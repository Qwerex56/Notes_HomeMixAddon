// notatki_notes for JARVIS: the household's notes shown today and the planned ones, with who wrote them and who liked
// them. Runs on the HomeMix server in Jint with the bridge's ctx; "today" is the date JARVIS passes, else UTC's.
export default async function ({ today }, ctx) {
	const day = today || new Date().toISOString().slice(0, 10);
	const notes = await ctx.data.list("notes");
	const likes = await ctx.data.list("likes");
	const members = await ctx.members();
	const name = (id) => members.find((m) => m.id === id)?.name ?? "Były domownik";
	const line = (d) => {
		const liked = likes.filter((l) => l.value.note === d.key && l.value.user !== d.value.author).map((l) => name(l.value.user));
		const days = d.value.from === d.value.until ? d.value.from : `${d.value.from}..${d.value.until}`;
		return `- ${name(d.value.author)}: ${d.value.text} (${days}${liked.length ? `, okejki: ${liked.join(", ")}` : ""}) id ${d.key}`;
	};
	const current = notes.filter((d) => d.value.from <= day && day <= d.value.until);
	const planned = notes.filter((d) => d.value.from > day).sort((a, b) => a.value.from.localeCompare(b.value.from));
	if (!current.length && !planned.length) return `Brak notatek na ${day} i później.`;
	const lines = [`Na dziś (${day}):`, ...(current.length ? current.map(line) : ["- nic"])];
	if (planned.length) lines.push("Zaplanowane:", ...planned.map(line));
	return lines.join("\n");
}
