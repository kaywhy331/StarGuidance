"""Local-only preview. Never mounted by the production profile service."""

import math
import unicodedata
from datetime import UTC, date, datetime, time
from functools import lru_cache
from typing import Any
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

import astronomy as sky
import geonamescache
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from profile_engine.dreamspell import calculate_dreamspell
from profile_engine.main import app as profile_app
from profile_engine.nine_star_ki import calculate_nine_star_ki
from profile_engine.numerology import calculate_numerology, reduce_number

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
SIGNS = [
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
]
STEMS = ["Jia", "Yi", "Bing", "Ding", "Wu", "Ji", "Geng", "Xin", "Ren", "Gui"]
BRANCHES = ["Zi", "Chou", "Yin", "Mao", "Chen", "Si", "Wu", "Wei", "Shen", "You", "Xu", "Hai"]
ELEMENTS = ["Wood", "Fire", "Earth", "Metal", "Water"]
BODIES = (
    "Sun",
    "Moon",
    "Mercury",
    "Venus",
    "Mars",
    "Jupiter",
    "Saturn",
    "Uranus",
    "Neptune",
    "Pluto",
)


def key(text: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFKD", text.casefold()) if c.isalnum())


@lru_cache(maxsize=1)
def catalog() -> dict[str, dict[str, Any]]:
    cache = geonamescache.GeonamesCache(min_city_population=5000)
    countries = cache.get_countries()
    result = {}
    for city_id, city in sorted(
        cache.get_cities().items(), key=lambda pair: -pair[1]["population"]
    ):
        code = city["countrycode"]
        country = countries.get(code, {}).get("name", code)
        region = city["admin1code"]
        name = city["name"]
        label = f"{name}, {region}, {country}" if region.isalpha() else f"{name}, {country}"
        result[city_id] = {
            "label": label,
            "terms": (key(label), key(name + country), key(name + code), key(name + region + code)),
            "timezone": city["timezone"],
            "latitude": city["latitude"],
            "longitude": city["longitude"],
        }
    return result


class Search(BaseModel):
    query: str = Field(min_length=2, max_length=100)


@app.post("/room/cities")
def cities(request: Search) -> list[dict[str, str]]:
    query = key(request.query)
    results = []
    if len(query) < 2:
        return []
    for city_id, city in catalog().items():
        if any(term.startswith(query) for term in city["terms"]):
            results.append({"id": city_id, "label": city["label"]})
            if len(results) == 9:
                break
    return results


class Birth(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(default="", max_length=200)
    birth: date = Field(ge=date(1900, 1, 1))
    clock: str = Field(default="", pattern=r"^(?:([01]\d|2[0-3]):[0-5]\d)?$")
    city: str = Field(default="", pattern=r"^\d{0,10}$")


def resolve(wall: datetime, zone: str) -> datetime:
    # Local times can have zero or two valid UTC instants around offset changes.
    tz = ZoneInfo(zone)
    candidates = {wall.replace(tzinfo=tz, fold=fold).astimezone(UTC) for fold in (0, 1)}
    valid = [dt for dt in candidates if dt.astimezone(tz).replace(tzinfo=None) == wall]
    if len(valid) != 1:
        raise ValueError("ambiguous" if valid else "skipped")
    return valid[0]


def instant(dt: datetime) -> sky.Time:
    return sky.Time.Make(dt.year, dt.month, dt.day, dt.hour, dt.minute, dt.second)


def angles(t: sky.Time, latitude: float, longitude: float) -> dict[str, float]:
    # Transform the true ecliptic basis to local north, west, up coordinates.
    rotation = sky.CombineRotation(
        sky.Rotation_ECT_EQD(t), sky.Rotation_EQD_HOR(t, sky.Observer(latitude, longitude, 0))
    )
    x = sky.RotateVector(rotation, sky.Vector(1, 0, 0, t))
    y = sky.RotateVector(rotation, sky.Vector(0, 1, 0, t))
    asc = math.atan2(-x.z, y.z)
    if x.y * math.cos(asc) + y.y * math.sin(asc) > 0:
        asc += math.pi
    mc = math.atan2(-x.y, y.y)
    if x.z * math.cos(mc) + y.z * math.sin(mc) < 0:
        mc += math.pi
    return {
        "Ascendant": math.degrees(asc) % 360,
        "Midheaven": math.degrees(mc) % 360,
        "Descendant": (math.degrees(asc) + 180) % 360,
        "Imum Coeli": (math.degrees(mc) + 180) % 360,
    }


def pillars(wall: datetime, sun: float) -> dict[str, Any]:
    # Gregorian local civil day at 00:00, no true-solar correction. Month 0
    # begins at Li Chun. Year and month use apparent solar longitude at birth.
    year = wall.year - int(wall.month <= 2 and 270 <= sun < 315) - 1984
    month = int((sun - 315) % 360 // 30)
    day = (wall.date() - date(2000, 1, 7)).days
    hour = ((wall.hour + 1) // 2) % 12

    def pair(stem: int, branch: int) -> str:
        return f"{STEMS[stem % 10]} {BRANCHES[branch % 12]}"

    return {
        "pillars": [
            pair(year, year),
            pair(2 * year + 2 + month, 2 + month),
            pair(day, day),
            pair(2 * day + hour + int(wall.hour == 23) * 2, hour),
        ],
        "element": ELEMENTS[day % 10 // 2],
    }


def zodiac(degrees: float) -> str:
    return SIGNS[int(degrees % 360 // 30)]


def lunar_return(now: sky.Time, target: float) -> sky.Time:
    # Find the next crossing of the natal tropical Moon longitude.
    def offset(t: sky.Time) -> float:
        return float((sky.EclipticGeoMoon(t).lon - target + 180) % 360 - 180)

    left = now
    for _ in range(29):
        right = left.AddDays(1)
        if offset(left) <= 0 < offset(right):
            for _ in range(14):
                mid = left.AddDays((right.ut - left.ut) / 2)
                if offset(mid) < 0:
                    left = mid
                else:
                    right = mid
            return right
        left = right
    raise RuntimeError("No lunar return found")


def stamp(t: sky.Time) -> str:
    moment: datetime = t.Utc()
    return moment.replace(tzinfo=UTC).isoformat(timespec="seconds")


def chart(wall: datetime, utc: datetime, city: dict[str, Any], now: sky.Time) -> dict[str, Any]:
    t = instant(utc)
    points = angles(t, city["latitude"], city["longitude"])
    planets = {body: sky.Ecliptic(sky.GeoVector(sky.Body[body], t, True)).elon for body in BODIES}
    planets["Sun"] = sky.SunPosition(t).elon
    planets["Moon"] = sky.EclipticGeoMoon(t).lon
    orb, planet, angle = min(
        (abs((lon - point + 180) % 360 - 180), body, name)
        for name, point in points.items()
        for body, lon in planets.items()
    )
    return {
        "signs": {name: zodiac(lon) for name, lon in (points | planets).items()},
        "bazi": pillars(wall, planets["Sun"]),
        "nearest": {"planet": planet, "angle": angle, "orb": round(orb, 2), "close": orb <= 5},
        "contacts": {
            name: stamp(lunar_return(now, longitude))
            for name, longitude in (points | planets).items()
            if name in {"Venus", "Midheaven", "Mars", "Mercury", "Sun", "Moon", "Saturn"}
        },
    }


@app.post("/room/chart")
def read(birth: Birth) -> dict[str, Any]:
    today = datetime.now(UTC)
    if birth.birth > today.date():
        raise HTTPException(422)
    nums = calculate_numerology(birth.name, birth.birth)
    ki = calculate_nine_star_ki(birth.birth)
    dream = calculate_dreamspell(birth.birth)
    now = instant(today)
    quarter = sky.SearchMoonQuarter(now)
    result: dict[str, Any] = {
        "nameNumbers": {
            "expression": nums.expression,
            "soul": nums.soul_urge,
            "personality": nums.personality,
        },
        "path": nums.life_path,
        "birthday": nums.birthday,
        "year": reduce_number(
            sum(map(reduce_number, (birth.birth.month, birth.birth.day, today.year)))
        ),
        "ki": [
            {"number": star.number, "phase": star.phase}
            for star in (ki.principal_star, ki.character_star, ki.energy_star)
        ],
        "dream": {
            "kin": dream.kin,
            "tone": dream.tone,
            "title": f"{dream.color} {dream.tone_name} {dream.solar_seal_name}",
        },
        "quarter": {
            "phase": ["New Moon", "First Quarter", "Full Moon", "Last Quarter"][quarter.quarter],
            "at": stamp(quarter.time),
        },
        "natal": None,
        "status": "incomplete",
    }
    if birth.city and birth.clock:
        city = catalog().get(birth.city)
        if not city:
            raise HTTPException(422)
        wall = datetime.combine(birth.birth, time.fromisoformat(birth.clock))
        try:
            utc = resolve(wall, city["timezone"])
        except ZoneInfoNotFoundError:
            result["status"] = "zone"
        except ValueError as error:
            result["status"] = str(error)
        else:
            if utc > today:
                raise HTTPException(422)
            result.update(natal=chart(wall, utc, city, now), status="complete")
    return result


app.mount("/", profile_app)
