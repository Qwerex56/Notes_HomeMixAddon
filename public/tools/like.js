// notatki_like for JARVIS: the person's "okejka" on a note, found by its id or by its text; announced as note.liked.
const find = (notes, note) => {
	const exact = notes.find((d) => d.key === note);
	if (exact) return exact;
	const wanted = (note ?? "").trim().toLowerCase();
	const hits = notes.filter((d) => d.value.text.toLowerCase().includes(wanted));
	if (!wanted || hits.length === 0) throw new Error("Nie ma takiej notatki; notatki_notes pokazuje je z id.");
	if (hits.length > 1) throw new Error(`Pasuje kilka notatek: ${hits.map((d) => `${d.value.text} (id ${d.key})`).join(", ")}.`);
	return hits[0];
};

export default async function ({ note }, ctx) {
	const found = find(await ctx.data.list("notes"), note);
	const me = (await ctx.context()).user.id;
	if (found.value.author === me) return `To Twoja notatka „${found.value.text}”: okejka jest dla innych.`;
	const key = `${found.key}.${me.replace(/-/g, "")}`;
	if (await ctx.data.get("likes", key)) return `Okejka na „${found.value.text}” już jest.`;
	const expires = new Date(`${found.value.until}T00:00:00Z`);
	expires.setUTCDate(expires.getUTCDate() + 1);
	await ctx.data.put("likes", key, { note: found.key, user: me }, { scope: "household", expiresAt: expires.toISOString() });
	await ctx.events.publish("note.liked", `Okejka: ${found.value.text}`, { note: found.key }).catch(() => undefined);
	return `Okejka na „${found.value.text}”.`;
}
