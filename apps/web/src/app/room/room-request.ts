export async function post<T>(data: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch("/api/room", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: signal ?? null,
  });
  if (!response.ok)
    throw Error(
      response.status === 410
        ? "This shuffle has expired. Start a new reading to shuffle again."
        : response.status === 422
          ? "Check your birth details and choose a city from the list."
          : "I couldn’t reach the reading room. Please try again.",
    );
  return response.json();
}
