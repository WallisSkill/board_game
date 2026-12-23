// How to play Phá Án (Case Files). Every rule here mirrors src/pha-an.js; update both together.
const ul = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>`;

const sections = [
  { id: 'muc-tieu', h: 'Goal', html: `<p>You are one squad of detectives and <b>win or lose together</b>. Read the file, dig deeper, and hand in a report: who did it, why, how, and where is the proof. All of it before the <b>48 hours</b> of the story are over.</p>
<p>For 1 to 6 players. On your own you hold the whole file. There are no bots.</p>` },
  { id: 'ho-so', h: 'The file', html: `<p>The papers are shared out evenly. Of a paper you do not hold you only see its <b>title and who has it</b>. To know what it says, ask them: by voice, in the chat, or across the table.</p>` + ul([
    'Press a paper to open it on the desk. A computer shows two side by side, a phone one.',
    'Press a line to mark it yellow. Only you see your marks.',
    'The <b>shared table</b> takes 3 papers that everybody can read. You can only put up your own, but anybody may take one off.',
    'New papers go to whoever holds the fewest.',
  ]) },
  { id: 'dieu-tra', h: 'Inquiries', html: `<p>Anybody can order an inquiry. The hours belong to all of you, so talk first.</p><table><tr><th>What</th><th>Hours</th><th>What it brings</th></tr>
<tr><td>Question</td><td>1</td><td>Somebody tells you more, or hands over their papers.</td></tr>
<tr><td>Confront</td><td>2</td><td>Pick a person and a paper you can read. If they told it differently, they have to think again.</td></tr>
<tr><td>Search</td><td>3</td><td>A close look at a place.</td></tr>
<tr><td>Look up records</td><td>4</td><td>Cameras, books, phone calls.</td></tr>
<tr><td>Laboratory</td><td>6</td><td>The lab examines a thing.</td></tr></table>
<p>Not every inquiry finds something, and there is no time for all of them. Some only open up at a later stage or once you have another paper.</p>` },
  { id: 'bao-cao', h: 'Reports', html: `<p>Every case has three stages. The captain asks a question, the squad answers with a report, and only then come the next order and new papers. The last report wants it all: who, why, one more point if the case needs it, and two papers as proof.</p>` + ul([
    'Pick the answers and attach papers from the file, also those that others hold.',
    'Once more than half of you have <b>signed</b>, the report goes in by itself. Any change clears all signatures.',
    'A wrong report costs <b>8 hours</b>. The captain only says how many points are right, not which.',
    'With fewer than 8 hours left it is your last report: wrong again, and the case is lost.',
  ]) },
  { id: 'goi-y', h: 'Hints and medals', html: `<p>If you are stuck, ask the captain for a hint. Each costs <b>4 hours</b>. When the case is solved, the hours left turn into a medal:</p>` + ul(['Gold: 20 hours or more.', 'Silver: 10 hours or more.', 'Bronze: fewer than that.']) + `<p>If you lose, you can start over or read the solution.</p>` },
  { id: 'meo', h: 'Tips', html: ul([
    'Make a timeline together: who was where, when, and which paper says so.',
    'Where two papers tell the same thing differently, ask why.',
    'A liar is not always the culprit. Some only hide what they are ashamed of.',
    'Before you name anybody, try to clear the other four.',
  ]) + `<p>All cases, people and places in this game are made up.</p>` },
];
export default { title: 'Case Files', sections };
