// notatki_done for JARVIS: "Gotowe" from the page. The note and its likes go; only its author or an Admin may.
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
	const context = await ctx.context();
	const admin = ["Admin", "Owner"].includes(context.household?.myRole);
	if (found.value.author !== context.user.id && !admin) throw new Error("Notatkę kończy jej autor albo Admin domu.");
	await ctx.data.delete("notes", found.key, { scope: "household" });
	for (const like of (await ctx.data.list("likes")).filter((l) => l.value.note === found.key)) {
		await ctx.data.delete("likes", like.key, { scope: "household" }).catch(() => undefined);
	}
	await ctx.events.publish("note.done", `Gotowe: ${found.value.text}`, { note: found.key }).catch(() => undefined);
	return `Gotowe: „${found.value.text}” zniknęła.`;
}
