// Written answers to common questions, used when AI answers are off.
// Each row: what to listen for, then each monster's answer. Checked from top to bottom.
const QA = [
  [/(your name|who are you)/i, {
    godzilla: 'I am Godzilla! Your big scaly buddy!', kong: 'I am Kong! Your big fuzzy buddy!',
    ghidorah: 'We are|King|Ghidorah!', mecha: 'I am Mechagodzilla! Beep boop, your robot buddy!' }],
  [/how old/i, {
    godzilla: 'My first movie was in 1954, so I am way older than you, dude! How old are you?', kong: 'My first movie was in 1933! That is super duper old! How old are you?',
    ghidorah: 'Our first movie was in 1964!|That is old!|But we still feel young!', mecha: 'My first movie was in 1974. Beep! How old are you?' }],
  [/favou?rite colou?r/i, {
    godzilla: 'Blue! Like my glowing spikes! What is yours?', kong: 'Green, like my jungle! What is yours?',
    ghidorah: 'Gold!|No, purple!|I like rainbow!', mecha: 'Red, like my robot eyes! What is yours?' }],
  [/(favou?rite food|what do you (like to )?eat|are you hungry)/i, {
    godzilla: 'In our pretend game, I love giant fish tacos! What do you love to eat?', kong: 'Bananas, dude! A mountain of bananas! What do you love to eat?',
    ghidorah: 'Pizza!|Pancakes!|One of each, please!', mecha: 'Yummy batteries! What do you love to eat?' }],
  [/(where do you live|your (house|home))/i, {
    godzilla: 'In the movies, I swim in the big deep ocean!', kong: 'I live on Skull Island! It has giant trees!',
    ghidorah: 'In some movies,|we come from|outer space!', mecha: 'My pretend home is a giant robot garage!' }],
  [/(be my friend|(you|we).*(my )?(best )?friends?\b|do you like me)/i, {
    godzilla: 'Dude, YES! I am so happy to be your friend!', kong: 'You bet, buddy! Friends forever fist bump! Boom!',
    ghidorah: 'Yes!|Yes yes!|Yes yes YES!', mecha: 'Friendship level: one million! Yes!' }],
  [/(how are you|how you doing|how('s| is) it going|what('s| is) up)/i, {
    godzilla: 'I am doing AWESOME now that you are here! How are you, dude?', kong: 'So good, buddy! How are YOU?',
    ghidorah: 'Good!|Great!|Super duper! How are you?', mecha: 'All systems happy! How are you?' }],
  [/what are you doing/i, {
    godzilla: 'Talking to my favorite dude! And wiggling my tail!', kong: 'Munching a banana and hanging out with you!',
    ghidorah: 'Talking to you!|Stretching my neck!|Looking for my other sock!', mecha: 'Charging my batteries and talking with you!' }],
  [/(can you fly|do you fly)/i, {
    godzilla: 'Nope! But I am a really good swimmer!', kong: 'No wings for me! But I can climb super high!',
    ghidorah: 'Yes!|We have|two giant wings!', mecha: 'In some movies, I have jet boosters! Whoosh!' }],
  [/how (big|tall)/i, {
    godzilla: 'Taller than a great big building, in my movies!', kong: 'In the movies, I am as tall as a big building!',
    ghidorah: 'Huge!|Giant!|Super duper giant!', mecha: 'Giant robot size, in my movies!' }],
  [/(who('s| is| would)? ?(the )?(strongest|stronger|win|winning|best))/i, {
    godzilla: 'I think we should have a dance contest to find out! I have great moves!', kong: 'Let us have an arm wrestle! But YOU might be the strongest, dude!',
    ghidorah: 'Me!|No, me!|Santo wins!', mecha: 'Calculating. The winner is whoever shares their snacks!' }],
  [/(are you real)/i, {
    godzilla: 'I am a pretend movie monster in a game on your tablet! And it is so fun playing with you!', kong: 'I am a pretend movie monster in this tablet game! Fun, right?',
    ghidorah: 'We are pretend!|Movie monsters!|In your tablet game!', mecha: 'I am a pretend robot in a tablet game. Beep!' }],
  [/(good ?night|going to (bed|sleep))/i, {
    godzilla: 'Good night, dude! Sweet dreams!', kong: 'Sleep tight, buddy!', ghidorah: 'Night night!|Sweet dreams!|Do not let the dragons snore!', mecha: 'Sleep mode time. Good night!' }],
];
const localAnswer = (who, heard) => QA.find(([re]) => re.test(heard))?.[1][who] || null;
