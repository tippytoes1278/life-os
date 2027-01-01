// The third area. Everyone gets mind and body; this one is theirs. Three small daily steps, each worth a point.
const AREAS = {
  Business: { acts: ['Write the three moves that matter', 'Contact one customer', 'Hand one job to someone else'], mission: 'Call one customer before noon.', opening: 'The phone had been ringing in Jack’s head all night. At ten he picked it up himself.' },
  Studies: { acts: ['Two 40-minute blocks, phone away', 'Test yourself on yesterday', 'Pick tomorrow’s topic'], mission: 'One 40-minute block before lunch.', opening: 'The page had beaten Jack twice. This time he closed the book and wrote it from memory.' },
  Work: { acts: ['Finish the hardest task first', 'One hour without messages', 'Close the day with a list'], mission: 'Hardest task first, messages after.', opening: 'Forty messages waited. Jack left them there and opened the one file that mattered.' },
  Money: { acts: ['Write down what you spent', 'Wait a day before buying', 'Ten minutes on the money plan'], mission: 'Write down every rupee you spend today.', opening: 'The number in the notebook was smaller than Jack feared. He wrote the next one under it.' },
  Relationships: { acts: ['Ten minutes with no phone', 'Call or message one person', 'Say one thank you out loud'], mission: 'Call one person you’ve been meaning to.', opening: 'Jack put his phone face down on the table. The conversation took a minute to warm up.' },
  Creative: { acts: ['25 minutes making, no judging', 'Finish one small piece', 'Show it to one person'], mission: 'Make something for 25 minutes.', opening: 'The first line was bad. Jack wrote the second anyway, and the third began to sing.' },
  'Something else': { acts: ['Choose one small step', 'Give it 25 minutes', 'Note what you learned'], mission: 'Give it 25 minutes today.', opening: 'No one had asked Jack to do this one. That was why it mattered.' },
}
const areaName = (a) => (a.area === 'Something else' ? a.areaOwn : a.area)

module.exports = { AREAS, areaName }
