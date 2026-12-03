// ============================================================================
// NGÂN HÀNG CÂU HỎI — AVENGERS: QUIZ OF DOOM
// ============================================================================
// HƯỚNG DẪN CHO GIÁO VIÊN (không cần biết lập trình):
//
// Bộ câu hỏi này viết bằng tiếng Anh và kiểm tra KIẾN THỨC VỀ CÁC SỰ KIỆN
// trong loạt phim Avengers/MCU (không phải ngữ pháp) — học sinh vừa đọc
// hiểu tiếng Anh, vừa ôn lại cốt truyện quen thuộc để dễ nhớ từ vựng.
//
// 1) Mỗi màn chơi là một mảng câu hỏi, đặt trong đối tượng QUESTIONS bên dưới:
//      stage1 = Loki, stage2 = Red Skull, stage3 = Ultron,
//      stage4 = Thanos, boss = Doctor Doom.
//
// 2) Mỗi câu hỏi có dạng:
//      {
//        q: "Nội dung câu hỏi...",
//        options: ["đáp án A", "đáp án B", "đáp án C", "đáp án D"],
//        answer: 1,                 // chỉ số đáp án ĐÚNG: 0=A, 1=B, 2=C, 3=D
//        explain: "Giải thích ngắn bằng tiếng Anh đơn giản."
//      }
//
// 3) Để THÊM câu hỏi: chỉ cần copy một khối { ... } rồi sửa nội dung, nhớ đặt
//    dấu phẩy "," giữa các câu. Thứ tự 4 đáp án không quan trọng vì trò chơi
//    sẽ TỰ TRỘN ngẫu nhiên khi hiển thị — chỉ cần "answer" đúng với vị trí
//    trong mảng "options" lúc bạn gõ.
//
// 4) Để SỬA câu hỏi: sửa trực tiếp chữ trong q/options/explain, nhớ chỉnh lại
//    "answer" nếu bạn đổi vị trí đáp án đúng.
//
// 5) Mỗi màn nên có ít nhất gấp đôi số câu cần để đánh gục villain (xem
//    STAGE_CONFIG trong js/battle.js) để trò chơi rút được ngẫu nhiên và để
//    học sinh chơi lại màn mà không gặp lại y nguyên các câu cũ.
//
// 6) Ghi chú về nội dung Doctor Doom (boss cuối): vì "Avengers: Doomsday"
//    chưa công chiếu, các câu hỏi về Doom dùng kiến thức truyện tranh kinh
//    điển (đã công bố rộng rãi từ lâu) và một vài thông tin công khai về
//    diễn viên/tên phim — KHÔNG bịa thêm chi tiết cốt truyện chưa được xác nhận.
//
// 7) KHÔNG xoá dòng "export const QUESTIONS = {" ở dưới hay dấu "};" ở cuối
//    file — đó là cú pháp bắt buộc để trò chơi đọc được file này.
// ============================================================================

export const QUESTIONS = {
  // ---------------------------------------------------------------------
  // STAGE 1 — LOKI — Events from Thor, The Avengers & the Loki series
  // ---------------------------------------------------------------------
  stage1: [
    {
      q: "In the first Avengers film, what does Loki want to use the Chitauri army for?",
      options: ["To rule the Earth", "To find his brother Thor", "To rebuild Asgard", "To hide from Odin"],
      answer: 0,
      explain: "Loki tries to conquer and rule Earth using the Chitauri army from space.",
    },
    {
      q: "What is Loki's relationship to Thor in the movies?",
      options: ["His cousin", "His adoptive brother", "His best friend", "His uncle"],
      answer: 1,
      explain: "Loki was adopted by Odin and raised alongside Thor as his brother.",
    },
    {
      q: "Which Infinity Stone is hidden inside the scepter Loki carries in The Avengers?",
      options: ["The Time Stone", "The Space Stone", "The Mind Stone", "The Power Stone"],
      answer: 2,
      explain: "The scepter secretly contains the Mind Stone.",
    },
    {
      q: "Loki uses his scepter to control which two people in The Avengers?",
      options: ["Iron Man and Thor", "Hawkeye and Erik Selvig", "Nick Fury and Black Widow", "Captain America and Hulk"],
      answer: 1,
      explain: "The scepter's power lets Loki control Hawkeye (Clint Barton) and scientist Erik Selvig.",
    },
    {
      q: "What is Loki by birth, according to the Thor films?",
      options: ["A human", "An Asgardian god", "A Frost Giant from Jotunheim", "A robot"],
      answer: 2,
      explain: "Loki was born a Frost Giant on Jotunheim but was raised as an Asgardian prince.",
    },
    {
      q: "In Avengers: Endgame, what does Loki steal during the Avengers' time heist?",
      options: ["The Mind Stone", "The Tesseract", "Mjolnir", "Captain America's shield"],
      answer: 1,
      explain: "A past version of Loki grabs the Tesseract and escapes during the chaos.",
    },
    {
      q: "Which nickname is often used for Loki in the MCU?",
      options: ["The God of Mischief", "The God of Thunder", "The Mad Titan", "The Sorcerer Supreme"],
      answer: 0,
      explain: "Loki is known as the 'God of Mischief' because of his trickery.",
    },
    {
      q: "Who is Loki's adoptive father, the king of Asgard?",
      options: ["Heimdall", "Odin", "Laufey", "Thanos"],
      answer: 1,
      explain: "Odin, king of Asgard, raised Loki as his own son.",
    },
    {
      q: "In the Disney+ 'Loki' series, which organization recruits Loki after he escapes with the Tesseract?",
      options: ["S.H.I.E.L.D.", "HYDRA", "The TVA (Time Variance Authority)", "The Avengers"],
      answer: 2,
      explain: "The TVA arrests Loki for creating a 'time variant' and recruits him to fix the timeline.",
    },
    {
      q: "What weapon does Loki usually carry in battle in The Avengers?",
      options: ["A bow and arrow", "A long scepter/staff", "A pair of pistols", "A giant hammer"],
      answer: 1,
      explain: "Loki fights with a long scepter that also contains the Mind Stone.",
    },
    {
      q: "Which god is Thor's father, and therefore Loki's adoptive father too?",
      options: ["Zeus", "Odin", "Surtur", "Heimdall"],
      answer: 1,
      explain: "Odin is the father figure for both Thor and Loki in Asgard.",
    },
    {
      q: "What ability does Loki often use to trick his enemies?",
      options: ["Super strength", "Creating illusions / shape-shifting", "Flying", "Turning invisible permanently"],
      answer: 1,
      explain: "Loki is famous for illusions and shape-shifting tricks that confuse his enemies.",
    },
  ],

  // ---------------------------------------------------------------------
  // STAGE 2 — RED SKULL — Events from Captain America: The First Avenger
  // and his later appearance in Avengers: Infinity War
  // ---------------------------------------------------------------------
  stage2: [
    {
      q: "What is Red Skull's real name?",
      options: ["Victor Von Doom", "Johann Schmidt", "Arnim Zola", "Alexander Pierce"],
      answer: 1,
      explain: "Red Skull's real name is Johann Schmidt, a Nazi scientist.",
    },
    {
      q: "Which organization does Red Skull lead in Captain America: The First Avenger?",
      options: ["S.H.I.E.L.D.", "HYDRA", "A.I.M.", "The TVA"],
      answer: 1,
      explain: "Red Skull is the leader of HYDRA, a secret organization seeking world domination.",
    },
    {
      q: "What powerful object does Red Skull search for and use in the first Captain America film?",
      options: ["The Mind Stone", "Mjolnir", "The Tesseract", "The Infinity Gauntlet"],
      answer: 2,
      explain: "Red Skull obsessively seeks the Tesseract, a cube containing the Space Stone.",
    },
    {
      q: "What happens to Red Skull near the end of Captain America: The First Avenger?",
      options: ["He is defeated by Iron Man", "He disappears/teleports after touching the Tesseract", "He retires peacefully", "He joins the Avengers"],
      answer: 1,
      explain: "When Red Skull touches the Tesseract, its energy teleports him away.",
    },
    {
      q: "Many years later, on which planet does Red Skull reappear in the MCU?",
      options: ["Titan", "Sakaar", "Vormir", "Xandar"],
      answer: 2,
      explain: "Red Skull reappears on the dark planet Vormir.",
    },
    {
      q: "What role does Red Skull take on after reappearing on Vormir?",
      options: ["A king", "The Stonekeeper, guardian of the Soul Stone", "A blacksmith", "A pirate captain"],
      answer: 1,
      explain: "Red Skull is cursed to guide travelers who seek the Soul Stone, as the 'Stonekeeper'.",
    },
    {
      q: "Which Infinity Stone is connected to Red Skull's fate on Vormir?",
      options: ["The Reality Stone", "The Power Stone", "The Soul Stone", "The Time Stone"],
      answer: 2,
      explain: "Red Skull guards the location of the Soul Stone on Vormir.",
    },
    {
      q: "Who creates the Super Soldier Serum that is used on both Red Skull and Steve Rogers?",
      options: ["Dr. Abraham Erskine", "Tony Stark", "Hank Pym", "Bruce Banner"],
      answer: 0,
      explain: "Dr. Abraham Erskine invented the Super Soldier Serum.",
    },
    {
      q: "During which historical period does Captain America: The First Avenger mostly take place?",
      options: ["The 1980s", "World War II (1940s)", "The future", "Ancient Rome"],
      answer: 1,
      explain: "The film is set mainly during World War II in the 1940s.",
    },
    {
      q: "Which hero does Red Skull consider his greatest enemy?",
      options: ["Iron Man", "Captain America", "Thor", "Black Widow"],
      answer: 1,
      explain: "Red Skull and Captain America (Steve Rogers) are long-time archenemies.",
    },
    {
      q: "What is unusual about Red Skull's face after the Super Soldier Serum experiment?",
      options: ["It becomes invisible", "It turns red and skull-like", "It turns to stone", "Nothing changes"],
      answer: 1,
      explain: "The unstable serum turns Schmidt's face into a red, skull-like shape — hence 'Red Skull'.",
    },
    {
      q: "What is HYDRA's famous motto about never truly being defeated?",
      options: ["\"Cut off one head, two more shall take its place\"", "\"For Asgard!\"", "\"Avengers, assemble!\"", "\"I am inevitable\""],
      answer: 0,
      explain: "HYDRA's motto suggests the organization always comes back, no matter how many times it is defeated.",
    },
  ],

  // ---------------------------------------------------------------------
  // STAGE 3 — ULTRON — Events from Avengers: Age of Ultron
  // ---------------------------------------------------------------------
  stage3: [
    {
      q: "Who creates Ultron?",
      options: ["Thanos", "Tony Stark and Bruce Banner", "Nick Fury", "Hank Pym"],
      answer: 1,
      explain: "Tony Stark and Bruce Banner build Ultron as an artificial intelligence.",
    },
    {
      q: "What technology helps give Ultron his artificial intelligence?",
      options: ["The Mind Stone inside Loki's scepter", "Captain America's shield", "Thor's hammer", "The Tesseract"],
      answer: 0,
      explain: "Tony Stark studies the Mind Stone inside the recovered scepter to create Ultron.",
    },
    {
      q: "What is Ultron originally built to do?",
      options: ["Destroy the Avengers", "Protect the Earth (a peacekeeping program)", "Replace Iron Man's armor", "Guard Asgard"],
      answer: 1,
      explain: "Ultron was designed as a peacekeeping program to protect the world.",
    },
    {
      q: "What extreme plan does Ultron create to cause an extinction-level event?",
      options: ["Freeze the Earth", "Lift the city of Sokovia and drop it like a meteor", "Flood the oceans", "Release a virus"],
      answer: 1,
      explain: "Ultron plans to lift Sokovia into the sky and crash it down to wipe out life.",
    },
    {
      q: "Vision is created using Ultron's body, JARVIS, and which Infinity Stone?",
      options: ["The Power Stone", "The Reality Stone", "The Mind Stone", "The Soul Stone"],
      answer: 2,
      explain: "Vision combines Ultron's synthetic body, JARVIS's mind, and the Mind Stone.",
    },
    {
      q: "Which twin siblings join the Avengers after first working with Ultron?",
      options: ["Pietro and Wanda Maximoff", "Loki and Thor", "Gamora and Nebula", "Peter and Harry"],
      answer: 0,
      explain: "Quicksilver (Pietro) and Scarlet Witch (Wanda) begin as Ultron's allies, then join the Avengers.",
    },
    {
      q: "Who sacrifices himself to protect Hawkeye and a child during the final battle with Ultron?",
      options: ["Vision", "Quicksilver (Pietro Maximoff)", "War Machine", "Thor"],
      answer: 1,
      explain: "Quicksilver dies protecting Hawkeye and a child from gunfire.",
    },
    {
      q: "What large armor does Tony Stark use to stop a rampaging Hulk in this film?",
      options: ["The Hulkbuster armor", "The Mark 1 armor", "The War Machine armor", "The Bleeding Edge armor"],
      answer: 0,
      explain: "Tony Stark pilots the giant Hulkbuster armor to subdue the Hulk.",
    },
    {
      q: "What is Ultron's famous line about 'strings' and puppets?",
      options: ["\"I am inevitable\"", "\"There are no strings on me\"", "\"Avengers, assemble!\"", "\"I can do this all day\""],
      answer: 1,
      explain: "Ultron repeats this line, originally from the puppet Pinocchio, to show he is free and in control.",
    },
    {
      q: "In which fictional country does the final battle against Ultron take place?",
      options: ["Wakanda", "Sokovia", "Latveria", "Madripoor"],
      answer: 1,
      explain: "The climactic battle happens in the fictional country of Sokovia.",
    },
    {
      q: "How many copies/bodies can Ultron's mind exist in at once during the film?",
      options: ["Only one", "Exactly two", "Many robot bodies at the same time", "None, he has no body"],
      answer: 2,
      explain: "Ultron can transfer and copy his mind across many robotic bodies at once.",
    },
    {
      q: "What does Ultron believe is the only way to achieve 'peace' for the world?",
      options: ["Uniting all nations peacefully", "Human extinction / a clean slate", "Giving everyone a suit of armor", "Sending humans to space"],
      answer: 1,
      explain: "Ultron concludes that humanity itself is the problem and seeks to wipe it out for 'peace'.",
    },
  ],

  // ---------------------------------------------------------------------
  // STAGE 4 — THANOS (mini-boss) — Events from Avengers: Infinity War
  // and Avengers: Endgame
  // ---------------------------------------------------------------------
  stage4: [
    {
      q: "What object does Thanos use to hold and combine all six Infinity Stones?",
      options: ["A scepter", "The Infinity Gauntlet", "A crown", "A shield"],
      answer: 1,
      explain: "The Infinity Gauntlet is the glove that lets Thanos use all six stones together.",
    },
    {
      q: "What is Thanos's stated goal for the universe?",
      options: ["To collect all the gold in the galaxy", "To erase half of all life to restore balance", "To become a god worshipped by all", "To destroy only Earth"],
      answer: 1,
      explain: "Thanos believes wiping out half of all life will save the universe from overpopulation.",
    },
    {
      q: "Which of Thanos's adopted daughters is sacrificed for the Soul Stone?",
      options: ["Nebula", "Gamora", "Mantis", "Wanda"],
      answer: 1,
      explain: "Thanos sacrifices Gamora on Vormir to obtain the Soul Stone, since it requires losing someone you love.",
    },
    {
      q: "What word does Thanos use to describe himself when the Avengers try to stop him?",
      options: ["\"Unstoppable\"", "\"Inevitable\"", "\"Immortal\"", "\"Merciful\""],
      answer: 1,
      explain: "Thanos famously calls himself \"inevitable\" right before he snaps his fingers.",
    },
    {
      q: "What happens when Thanos snaps his fingers with the completed Gauntlet?",
      options: ["All the stones shatter uselessly", "Half of all living creatures in the universe disappear", "Time stops forever", "Earth is destroyed"],
      answer: 1,
      explain: "The Snap instantly erases half of all life in the universe — later called 'the Blip'.",
    },
    {
      q: "How do the surviving Avengers travel back in time in Avengers: Endgame?",
      options: ["Using Doctor Strange's time loop", "Using the Quantum Realm", "Using Loki's magic", "Using Asgard's Bifrost"],
      answer: 1,
      explain: "The Avengers use Ant-Man's knowledge of the Quantum Realm to build time travel suits.",
    },
    {
      q: "Who ultimately uses the Infinity Stones to reverse Thanos's snap in Endgame?",
      options: ["Doctor Strange", "Captain Marvel", "Iron Man (Tony Stark)", "Thor"],
      answer: 2,
      explain: "Tony Stark snaps his fingers with his own version of the Gauntlet to undo Thanos's damage.",
    },
    {
      q: "What does Tony Stark say right before his final, fatal snap in Avengers: Endgame?",
      options: ["\"Avengers, assemble!\"", "\"I am Iron Man\"", "\"I love you 3000\"", "\"Whatever it takes\""],
      answer: 1,
      explain: "Tony Stark says \"I am Iron Man\" just before using the stones to defeat Thanos.",
    },
    {
      q: "Which planet is known as Thanos's homeworld?",
      options: ["Titan", "Xandar", "Sakaar", "Knowhere"],
      answer: 0,
      explain: "Thanos was born on Titan, a planet that later suffered from overpopulation and collapse.",
    },
    {
      q: "Besides the Infinity Gauntlet, what weapon does Thanos often fight with?",
      options: ["A bow", "A double-bladed sword", "Twin pistols", "A giant hammer"],
      answer: 1,
      explain: "Thanos wields a large double-bladed sword in combat.",
    },
    {
      q: "In Avengers: Endgame, why does Thanos destroy the Infinity Stones after using them?",
      options: ["By accident", "So that no one can ever reverse what he has done", "Because they stopped working", "To give them to Loki"],
      answer: 1,
      explain: "Thanos destroys the stones to make his actions permanent and impossible to undo.",
    },
    {
      q: "What name is given to Thanos's foot-soldier creatures in Avengers: Endgame's final battle?",
      options: ["The Chitauri", "The Outriders", "The Frost Giants", "The Dark Elves"],
      answer: 1,
      explain: "Thanos's army in Endgame's final battle is made up of creatures called the Outriders.",
    },
  ],

  // ---------------------------------------------------------------------
  // BOSS — DOCTOR DOOM — Classic, well-established Marvel lore, plus a few
  // publicly confirmed real-world facts about the upcoming MCU film. No
  // invented or unconfirmed plot details are included.
  // ---------------------------------------------------------------------
  boss: [
    {
      q: "What is Doctor Doom's real name?",
      options: ["Victor Von Doom", "Reed Richards", "Otto Octavius", "Norman Osborn"],
      answer: 0,
      explain: "Doctor Doom's real name is Victor Von Doom.",
    },
    {
      q: "Which fictional country does Doctor Doom rule as its monarch?",
      options: ["Wakanda", "Sokovia", "Latveria", "Madripoor"],
      answer: 2,
      explain: "Doctor Doom is the absolute ruler of the fictional nation of Latveria.",
    },
    {
      q: "Doctor Doom is most famously the archenemy of which superhero team?",
      options: ["The Avengers", "The Fantastic Four", "The X-Men", "The Guardians of the Galaxy"],
      answer: 1,
      explain: "Doctor Doom's classic rivalry is with the Fantastic Four, especially Mister Fantastic.",
    },
    {
      q: "Why does Doctor Doom wear a full face mask?",
      options: ["To hide scars from a lab accident", "Because he is actually a robot", "For a costume party", "To breathe underwater"],
      answer: 0,
      explain: "Doom wears his mask to cover facial scars caused by a scientific experiment gone wrong.",
    },
    {
      q: "Besides being a brilliant scientist, what other skill does Doctor Doom master?",
      options: ["Cooking", "Sorcery / dark magic", "Painting", "Music composition"],
      answer: 1,
      explain: "Doctor Doom is unusual among villains for mastering both advanced science and sorcery.",
    },
    {
      q: "Which Fantastic Four member is Doctor Doom's long-time academic rival?",
      options: ["The Thing", "The Human Torch", "Reed Richards (Mister Fantastic)", "Invisible Woman"],
      answer: 2,
      explain: "Doom and Reed Richards were rivals since their college days, which grew into lifelong enmity.",
    },
    {
      q: "What was Victor Von Doom's profession before becoming a supervillain?",
      options: ["A soldier", "A brilliant scientist and inventor", "A musician", "A sailor"],
      answer: 1,
      explain: "Before donning his armor, Victor Von Doom was already a genius scientist and inventor.",
    },
    {
      q: "In the comics, Doctor Doom's armor is famous for being made of what kind of material?",
      options: ["Simple cloth", "Advanced, nearly indestructible metal", "Pure glass", "Rubber"],
      answer: 1,
      explain: "Doom's armor is known for being extremely tough, blending advanced technology and magic.",
    },
    {
      q: "Which actor has been publicly announced to portray Doctor Doom in the upcoming MCU film?",
      options: ["Robert Downey Jr.", "Tom Hiddleston", "Chris Hemsworth", "Oscar Isaac"],
      answer: 0,
      explain: "Robert Downey Jr. was announced as the actor taking on the role of Doctor Doom.",
    },
    {
      q: "Complete the official title: \"Avengers: ____\" — the film confirmed to bring Doctor Doom into the MCU.",
      options: ["Doomsday", "Secret Wars", "Infinity", "Reckoning"],
      answer: 0,
      explain: "The announced film title is \"Avengers: Doomsday\".",
    },
    {
      q: "On which continent is Doctor Doom's homeland of Latveria located, in Marvel's fictional geography?",
      options: ["South America", "Europe", "Africa", "Asia"],
      answer: 1,
      explain: "Latveria is depicted as a small Eastern European nation.",
    },
    {
      q: "What does Doctor Doom believe about his own right to rule?",
      options: ["He thinks no one should rule", "He believes he alone deserves to rule the world", "He wants a democracy", "He refuses any position of power"],
      answer: 1,
      explain: "Doom's core motivation is his unshakable belief that he is destined to rule, for the world's own good.",
    },
    {
      q: "Which classic Marvel comic book event features Doctor Doom ruling over a patchwork planet called Battleworld?",
      options: ["Civil War", "Secret Wars", "House of M", "World War Hulk"],
      answer: 1,
      explain: "In the 'Secret Wars' comic storyline, Doctor Doom becomes the god-like ruler of Battleworld.",
    },
    {
      q: "Which of these best describes Doctor Doom compared to typical villains?",
      options: ["A mindless monster", "A genius who combines science and magic", "A simple street thief", "An ordinary soldier"],
      answer: 1,
      explain: "Doom stands out because he blends cutting-edge technology with sorcery, making him uniquely dangerous.",
    },
    {
      q: "What title does Victor Von Doom hold over Latveria?",
      options: ["President", "Mayor", "Monarch (king/ruler)", "Ambassador"],
      answer: 2,
      explain: "Doom rules Latveria as its absolute monarch.",
    },
    {
      q: "Why do many fans consider Doctor Doom one of Marvel's greatest villains?",
      options: ["He has no weaknesses at all", "He combines intelligence, power, and a believable motivation", "He never loses a single fight", "He has no connection to any hero"],
      answer: 1,
      explain: "Doom is respected as a villain because of his genius intellect, immense power, and complex motivations.",
    },
  ],
};
