"""Regression tests for the local preview, separate from certification fixtures."""

from datetime import UTC, date, datetime
from math import isclose

import astronomy as sky
import pytest
from fastapi.testclient import TestClient

from profile_engine.main import app as production
from room.api import Birth, angles, app, instant, lunar_return, pillars, read, resolve


def test_solar_terms_and_jia_zi_day() -> None:
    # Published calendar example recorded in docs/READING-ROOM.md.
    wall = datetime(2000, 1, 7, 12)
    t = instant(resolve(wall, "Asia/Shanghai"))
    assert pillars(wall, sky.SunPosition(t).elon)["pillars"] == [
        "Ji Mao",
        "Ding Chou",
        "Jia Zi",
        "Geng Wu",
    ]
    spring = datetime(2024, 2, 4, 12)
    assert pillars(spring, 314.999)["pillars"][:2] == ["Gui Mao", "Yi Chou"]
    assert pillars(spring, 315)["pillars"][:2] == ["Jia Chen", "Bing Yin"]
    assert pillars(wall.replace(hour=23), 288)["pillars"][2:] == ["Jia Zi", "Bing Zi"]


def test_civil_offsets_and_missing_and_repeated_hours() -> None:
    assert resolve(datetime(1990, 4, 5, 14, 32), "America/Los_Angeles") == datetime(
        1990, 4, 5, 21, 32, tzinfo=UTC
    )
    assert resolve(datetime(2020, 5, 3, 12), "Asia/Kathmandu").hour == 6
    with pytest.raises(ValueError, match="skipped"):
        resolve(datetime(2024, 3, 10, 2, 30), "America/New_York")
    with pytest.raises(ValueError, match="ambiguous"):
        resolve(datetime(2024, 11, 3, 1, 30), "America/New_York")


def test_greenwich_angles_and_moon_crossing_at_wrap() -> None:
    now = sky.Time.Make(2000, 1, 1, 12, 0, 0)
    points = angles(now, 51.477, 0)
    assert isclose(points["Midheaven"], 279.61, abs_tol=0.02)
    assert isclose(points["Ascendant"], 24.27, abs_tol=0.02)
    assert isclose(points["Ascendant"] + 180, points["Descendant"])
    assert isclose(points["Midheaven"] - 180, points["Imum Coeli"])
    for goal in [0, 140, 359.99]:
        t = lunar_return(now, goal)
        assert 0 < t.ut - now.ut < 29
        assert abs((sky.EclipticGeoMoon(t).lon - goal + 180) % 360 - 180) < 0.002


def test_chart_is_private_and_uses_actual_place_and_time() -> None:
    client = TestClient(app)
    assert TestClient(production).post("/room/chart", json={}).status_code == 404
    city = client.post("/room/cities", json={"query": "los angeles"}).json()[0]
    assert city["id"] == "5368361"
    data = {"birth": "1990-04-05", "name": "Synthetic Example", "clock": "14:32"}
    result = client.post("/room/chart", json={**data, "city": city["id"]})
    assert result.status_code == 200
    assert all(value not in result.text for value in ("1990-04-05", "Synthetic Example", "5368361"))
    chart = result.json()
    assert chart["status"] == "complete"
    assert chart["natal"]["signs"]["Ascendant"] == "Leo"
    assert chart["natal"]["nearest"]["angle"] == "Descendant"
    contacts = chart["natal"]["contacts"]
    assert contacts["Midheaven"] != contacts["Venus"]
    for change in [{"clock": "03:15"}, {"city": "2643743"}]:
        changed = client.post("/room/chart", json={**data, "city": city["id"], **change}).json()
        # Cities can share a rising sign. Compare angularity and UTC contacts.
        assert changed["natal"]["contacts"]["Venus"] != contacts["Venus"]
        if "clock" in change:
            assert changed["natal"]["signs"]["Ascendant"] == "Aquarius"
        else:
            assert changed["natal"]["nearest"]["planet"] == "Moon"
            assert changed["natal"]["nearest"]["angle"] == "Ascendant"
        assert changed["path"] == chart["path"]
    assert client.post("/room/chart", json={**data, "city": "999999999"}).status_code == 422


def test_incomplete_and_ambiguous_births_never_invent_a_time() -> None:
    for city, clock in (("", ""), ("5128581", ""), ("", "09:15")):
        result = read(Birth(birth=date(1987, 7, 26), city=city, clock=clock))
        assert result["status"] == "incomplete"
        assert result["natal"] is None
        assert result["path"] == 22
        assert result["dream"]["kin"] == 34
    result = read(Birth(birth=date(2024, 11, 3), clock="01:30", city="5128581"))
    assert result["status"] == "ambiguous"
    assert result["natal"] is None
