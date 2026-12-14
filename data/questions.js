'use strict';
// Each correct option is stored separately. Options are shuffled before play.
const QuestData=(()=>{
const wishes={
KINDNESS:"May you meet kind people wherever you go!",
LAUGHTER:"May your home be full of laughter!",
SUNSHINE:"May every winter day bring a little sunshine!",
GOODWILL:"May you share the joy of giving!",
STRENGTH:"May you feel strong and ready for new adventures!",
PATIENCE:"May you have time to learn and grow!",
SERENITY:"May your Christmas be calm and peaceful!",
GLADNESS:"May your heart be full of joy!",
PROGRESS:"May you learn something new every day!",
TREASURE:"May you find a little treasure under the tree!"
};
const games=[
['flash','Santa’s Flashlight','Rocco','The lights are out! Move your torch over the shelves. Find the device in the clue. On a touchscreen, tap once to light it up and again to choose it. You can also use Tab and Enter.'],
['match','Christmas Twins','Carla','Find the one picture on both cards. Tap it, then choose its English name. The clock counts up. Take your time!'],
['elf','Guess the Elf','Big Al','Which elf is texting us? Read three clues. Tap elves to cross them out or bring them back. Leave one and check, or use Pick one directly.'],
['tree','Decorate the Christmas Tree','Carla','Read the message. Drag the decoration to a numbered spot, or select the decoration and then the spot. Check the colour, shape and number.'],
['bake','Gingerbread Bakery','Big Al','Follow the recipe on my tablet. Choose the ingredients and amounts, mix, bake and decorate a gingerbread friend.'],
['pan','Explore Santa’s Workshop','Rocco','Drag the room or use the arrows. Find a bright pin. Listen to the message or read it. Solve two tasks to light up a new place.'],
['vault','Santa’s Secret Vault','Carla','There are three locks. Solve four puzzles for each lock. Write down the digits in order, then turn the wheels to open it.'],
['exam','Santa’s Exam Factory','Rocco','One last test for your workshop pass! Choose, type or build the answer. Finish twelve questions to get your certificate.']
].map(([id,title,host,help])=>({id,title,host,help}))
const tech=[
['camera','camera','Take a photo with this. Look for a big round lens.'],
['computer','computer','Find the desktop computer with a tower next to its screen.'],
['headphones','headphones','Put these over your ears to listen to a song.'],
['keyboard','keyboard','Use the letter keys to type an email.'],
['laptop','laptop','Find the computer you can fold and put in a bag.'],
['phone','mobile phone','Find the small phone you can use to text a friend.'],
['mouse','mouse','Move this on your desk to click on a picture.'],
['printer','printer','Use this to put your photo on paper.'],
['screen','screen','Look for the single screen on a stand. There is no tower.'],
['speakers','speakers','Find two tall boxes. Everyone can hear the music.'],
['tablet','tablet','Find the big touch screen you hold like a book.'],
['tv','TV','Watch a film on this. It has an aerial on top.'],
['rocket','rocket','It can fly into space.']
].map(([id,name,clue])=>({id,name,clue,answerKey:id}))
const messages=[
 'I’m taking a selfie with Santa.','I’m texting Rocco.','I’m downloading a Christmas song.','I’m sending an email to Carla.',
 'I’m chatting online with Big Al.','I’m watching a video on my tablet.','I’m talking on the phone.','I’m using the printer.',
 'I’m looking for my headphones.','I’m playing a computer game.','I’m surfing the Internet.','I’m taking a photo of the tree.'
]
const elves=['Pip','Finn','Bea','Dot','Max','Eve','Leo','Sam','Zoe','Kit','Ben','Ivy'].map((name,i)=>{
const hat=['red','blue','green'][Math.floor(i/4)],hair=i%2?'brown':'blond',specs=i%4>=2;
return {name,hat,hair,specs,message:messages[i],answerKey:name,clues:['The elf is wearing a '+hat+' hat.',i%3===0?'The elf’s hair is '+(i%2?'darker than Pip’s.':'lighter than Finn’s.'):'The elf has got '+hair+' hair.',specs?'The elf is wearing glasses.':'The elf hasn’t got glasses.']}
})
const ornaments=['red','blue','yellow','green'].flatMap(c=>['bauble','star','bell'].map(n=>c+' '+n))
const tree=[
'Rocco is putting a red bauble on the left in the top row.',
'Carla is hanging a blue star on the right in the top row.',
'There is a yellow bell just below spot 1, on the left.',
'Big Al is putting a green star between 3 and 5.',
'There is a blue bauble on the right in row two.',
'Carla is hanging a red bell on the left in row three.',
'There are three spots in row three. Put a yellow star in the middle.',
'Rocco is putting a green bauble on the right in row three.',
'There is a red star on the far left in the bottom row.',
'Put a blue bell between spots 9 and 11.',
'Big Al is hanging a yellow bauble just to the left of spot 12.',
'There is a green bell on the far right in the bottom row.'
].map((prompt,i)=>({prompt,answerKey:[[0,4,8,10,3,2,7,9,1,5,6,11][i],i+1],hint:'Count rows from the top. Left and right are your left and right.'}))
const food=['flour','ginger','sugar','butter','egg','honey','milk','cocoa','apple','orange','blue icing','red icing']
const q=(prompt,answerKey,hint,...other)=>({prompt,answerKey,hint,other,kind:other.length?'choice':'type'})
const order=(answerKey,hint)=>({...q('Put the words in order.',answerKey,hint),kind:'order'})
const bake=[
q('First, find some flour. Which ingredient do we need?','flour','Flour is the white powder we use to make bread.','sugar','ginger','cocoa'),
q('The screen says “300 g of flour”. Set the scales to the right number of grams.','300','Read all three digits. Use grams, not cups.'),
q('Next, add two teaspoons of a spice. We’re making gingerbread.','ginger','Look at the first part of “gingerbread”.','sugar','flour','cocoa'),
q('Now add 100 g of something sweet. It’s white and dry.','sugar','Honey is wet. Flour is not sweet.','flour','honey','milk'),
q('Mix the dry ingredients before you add the butter. What are you doing now?','I’m mixing flour, ginger and sugar.','Only the three dry ingredients are in the bowl.','I’m adding an egg.','I’m mixing butter and honey.'),
q('Take 100 g of butter from the fridge. Which ingredient is it?','butter','Choose the yellow block. We can spread it on bread.','milk','honey','egg'),
q('Add ___ egg. Choose the missing word.','an','Egg begins with a vowel sound. We need one egg.','a','some'),
q('Carla is adding two spoons of honey. Choose the food and set the number of spoons.','honey 2','Count the spoons. Honey is sweet and golden.'),
q('Mix everything into dough. Then roll it out. Which action comes first?','Mix the dough.','“Then” tells you what happens second.','Roll out the dough.','Cut out the shapes.'),
q('Rocco is rolling out the dough. What comes next, before baking?','Cut out the shapes.','We need a gingerbread person, not a big sheet of dough.','Put on the icing.','Cool the biscuits.'),
q('The biscuits are in the oven. The timer on the tablet says “ten minutes”. Set the timer in minutes.','10','Type the number that comes after nine.'),
q('The biscuits are cool. Big Al wants blue buttons. Decorate his biscuit.','blue icing','Check the colour of the buttons in the message.','red icing','sugar','honey')
]
const pan=[
['Telephone',.117,'Hello, it’s Carla here. Can I speak to Big Al, please? I’m at the toy shop. My mobile phone isn’t working.',
q('Who is calling?','Carla','Listen for the name after “it’s”.','Big Al','Rocco'),q('What isn’t working?','Her mobile phone','Carla names the problem at the end.','Her laptop','Her camera')],
['Bookshelf',.247,'Rocco is reading a book about space. He likes rockets, but he is scared of flying. He wants to make a small rocket at home.',
q('What is the book about?','Space','Listen to the first sentence.','Christmas','Animals'),q('What is Rocco scared of?','Flying','Look for the words after “scared of”.','Reading','Making rockets')],
['Tree',.416,'Big Al is taking a photo of the tree. Carla is not in the photo. She is behind Big Al. She is sending an email to Santa.',
q('Who is taking a photo?','Big Al','Who is taking a photo?','Carla','Santa'),q('Where is Carla?','Behind Big Al','Listen for the position word before “Big Al”.','In front of the tree','Next to Santa')],
['Window',.568,'Look out of the window! Two elves are running to the workshop. One has got a box. The other is carrying a tablet. They are late.',
q('How many elves are running? Write a number.','2','Count the elf with the box and the elf with the tablet.'),q('Why are they running?','They are late.','The reason comes at the end of the message.','They are scared.','They are playing a game.')],
['Rocket',.733,'I’m in a simulator at space camp. I can see the Earth on a screen. I’m not in a real rocket! After lunch I can meet an astronaut.',
q('Where is the speaker now?','In a simulator','A picture on a screen can look real.','In a real rocket','On the Moon'),q('Who can the speaker meet after lunch?','An astronaut','Listen for a job at the end.','A teacher','A pilot')],
['Letters',.861,'Santa is reading three emails. The first is from Rocco. The second is from Carla. The last is from Big Al. He wants new headphones.',
q('Who wrote the second email?','Carla','First, second, last. Listen for the middle name.','Big Al','Rocco'),q('What does Big Al want?','Headphones','Listen for the device in the last sentence.','Speakers','A keyboard')]
].map(([name,x,text,...questions])=>({name,x,text,questions}))
const vault=[
q('Fix one word. “He are texting Carla.” Type the correct sentence.','He is texting Carla.','He takes the singular form of be.'),
order('Is Rocco using the printer?','Start with the verb be. Put the name before the action.'),
q('Carla is calling Rocco. His phone is in his bag. He can’t hear it. Whose phone is in the bag? Type a name.',['Rocco','Rocco’s'],'“His” refers to the boy Carla is calling.'),
q('Crack the word. Take the first letters of Mouse, Online, Online, Night.','moon','Write one letter for each word, including both O words.'),
q('Fix the spelling. “I am siting at my desk.” Type only the corrected action word.','sitting','Sit ends in one vowel and one consonant. Double the final consonant before -ing.'),
order('They are not watching TV.','Use subject + be + not + verb-ing.'),
q('Big Al is not sleeping. He is listening to music. Rocco is asleep. Who is awake?','Big Al','The word “not” changes the meaning.','Rocco','Both friends'),
q('One verb fits both gaps. ___ a selfie. ___ a photo.','take','Use the verb for making a picture with a camera.'),
q('Fix one word. “We are good in English.” Type the correct preposition.','at','Use the same preposition as in “bad at maths”.'),
order('What is Carla downloading?','Question word first, then be, the name and the action.'),
q('The screen is black. My project is on the computer. I can’t see it and the lesson starts in one minute. How do I feel?','worried','Think about a problem just before a lesson.','bored','happy'),
q('Find the word. Take the first letters of Tablet, Email, X-ray, TV.','text','Read the initials in order. The verb means to send a short message.')
]
const exam=[
q('I want this song on my laptop. I need to ___ it from the Internet.','download','The file moves from the Internet to your device.','text','chat'),
q('Carla and I ___ online after school. We write messages to each other.','chat','Choose the verb for having a conversation.','take','surf'),
q('I use a browser to ___ the Internet. Type one verb.','surf','Think of riding waves. The same verb goes with “the Internet”.'),
q('Which device puts a photo on paper?','printer','You need a device that uses ink.','screen','keyboard'),
q('I can’t find my phone. I’m ___ about it.','worried','The phone is missing. Think of a problem.','excited','bored'),
q('It’s midnight. Big Al wants to sleep. He’s ___.','tired','He needs rest.','angry','scared'),
q('We’re doing the same exercise for the tenth time. Nothing is interesting. I’m ___.','bored','Think about how you feel when nothing is interesting.','happy','scared'),
q('Someone broke my camera. I’m shouting, “That’s not OK!” I’m ___.','angry','The speaker is shouting because something is wrong.','tired','happy'),
q('Carla ___ taking a selfie right now.','is','Use be with one person.','are','am'),
q('I ___ not sending an email. Type the full form of be.','am','Which form of be goes with I?'),
q('Look! The elves ___ playing a computer game.','are','Elves means more than one elf.','is','am'),
q('Write the -ing form of “take”.','taking','Drop the final silent e before adding -ing.'),
order('Are you watching a video?','In a question, put be before you.'),
order('Why is Big Al running?','Why + be + name + action.'),
q('Is Carla reading? No, she ___. Use one short form.','isn’t','Repeat the verb in the question and make it negative.'),
q('Are they talking on the phone? Yes, they ___.','are','The short answer repeats the helping verb.','do','is'),
q('Rocco is interested ___ space travel.','in','Think of the phrase “take an interest in”.','of','at'),
q('I’m excited ___ the holidays.','about','Use the preposition that follows “worried”.','in','of'),
q('Big Al is scared ___ spiders.','of','Use the same preposition as after “afraid”.','about','at'),
q('Carla is bad ___ computer games.','at','Good and bad take the same preposition for skills.','in','of'),
q('“Hello, it’s Rocco here. Can I ___ to Carla, please?” Type the missing verb.',['speak','talk'],'Use the verb for asking to have a conversation.'),
q('“Can I speak to Big Al?” He’s at the park. What do you say?','I’m afraid he’s out.','He isn’t at home.','It’s Big Al for you!','This is Big Al.'),
q('“It’s Carla ___ you!” You are giving Rocco the phone.','for','The call is meant for Rocco.','to','at'),
q('I use a tablet. I use a laptop, ___.','too','You need a word at the end meaning “as well”.','also','and'),
order('I also send emails.','Put also before the main verb.')
]
return {wishes,games,tech,elves,ornaments,tree,food,bake,pan,vault,exam}
})()
if(typeof module!=='undefined')module.exports=QuestData;
