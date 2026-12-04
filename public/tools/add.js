// notatki_add for JARVIS: a note for the household, like the page's form (64 characters, from..until days), written
// with the person's rights and announced on the bus as note.added. The note expires after its last day.
const MAX_LENGTH = 64;
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "");

export default async function ({ text, from, until, today }, ctx) {
	const day = isDay(today) ? today : new Date().toISOString().slice(0, 10);
	const start = from || day;
	const end = until || start;
	const trimmed = (text ?? "").trim();
	if (!trimmed) throw new Error("Wpisz treść notatki.");
	if (trimmed.length > MAX_LENGTH) throw new Error(`Najwyżej ${MAX_LENGTH} znaki.`);
	if (!isDay(start) || !isDay(end)) throw new Error("Podaj dni jako RRRR-MM-DD.");
	if (end < start) throw new Error("„Do” nie może być przed „od”.");
	if (end < day) throw new Error("Ta notatka już by zniknęła.");

	const me = (await ctx.context()).user.id;
	const id = Array.from({ length: 12 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
	const expires = new Date(`${end}T00:00:00Z`);
	expires.setUTCDate(expires.getUTCDate() + 1);
	const value = { text: trimmed, from: start, until: end, author: me, createdAt: new Date().toISOString() };
	await ctx.data.put("notes", id, value, { scope: "household", expiresAt: expires.toISOString() });
	await ctx.events.publish("note.added", `Nowa notatka: ${trimmed}`, { note: id, from: start, until: end }).catch(() => undefined);
	return `Dodano notatkę „${trimmed}” (${start === end ? start : `${start}..${end}`}), id ${id}.`;
}
