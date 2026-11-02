const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from server/.env
dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Course = require('../models/Course');
const Chapter = require('../models/Chapter');
const Unit = require('../models/Unit');
const Prompt = require('../models/Prompt');
const Progress = require('../models/Progress');
const Activity = require('../models/Activity');

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lingotran_dashboard';
    console.log(`[Seed Script] Connecting to MongoDB: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    console.log('[Seed Script] Purging existing database collections...');
    await Promise.all([
      User.deleteMany({}),
      Course.deleteMany({}),
      Chapter.deleteMany({}),
      Unit.deleteMany({}),
      Prompt.deleteMany({}),
      Progress.deleteMany({}),
      Activity.deleteMany({}),
    ]);
    console.log('[Seed Script] Collections cleared successfully.');

    // 1. Create Course
    console.log('[Seed Script] Creating Course...');
    const course = await Course.create({
      title: 'Spanish A1: Beginner Essentials',
      description: 'Master foundational Spanish conversation, essential vocabulary, grammar structures, and daily expressions for everyday fluency.',
      targetLanguage: 'Spanish',
      level: 'A1',
      totalUnits: 12,
      thumbnailUrl: 'https://images.unsplash.com/photo-1543783207-ec64e4d95325?auto=format&fit=crop&w=600&q=80',
    });

    // 2. Create Chapters
    console.log('[Seed Script] Creating Chapters...');
    const chapters = await Chapter.insertMany([
      {
        title: 'Chapter 1: Greetings & Introductions',
        description: 'Learn foundational greetings, how to introduce yourself, state where you are from, and express polite courtesies.',
        courseId: course._id,
        sequenceOrder: 1,
      },
      {
        title: 'Chapter 2: Food, Dining & Ordering',
        description: 'Navigate cafes and restaurants, order food and beverages, ask about ingredients, and settle the bill.',
        courseId: course._id,
        sequenceOrder: 2,
      },
      {
        title: 'Chapter 3: Travel, Directions & City Life',
        description: 'Master asking for directions, using public transport, booking hotels, and navigating unfamiliar cities.',
        courseId: course._id,
        sequenceOrder: 3,
      },
    ]);

    // 3. Create Units (4 units per chapter = 12 total units)
    console.log('[Seed Script] Creating Units...');
    const unitsData = [
      // Chapter 1 Units
      {
        title: 'Unit 1.1: Saying Hello & Goodbye',
        description: 'Master formal and informal greetings (Hola, Buenos días, Hasta luego).',
        chapterId: chapters[0]._id,
        courseId: course._id,
        sequenceOrder: 1,
        focusSkill: 'speaking',
        durationMinutes: 15,
      },
      {
        title: 'Unit 1.2: Introducing Yourself & Origin',
        description: 'Express your name, nationality, and hometown (Me llamo Alex, Soy de...).',
        chapterId: chapters[0]._id,
        courseId: course._id,
        sequenceOrder: 2,
        focusSkill: 'listening',
        durationMinutes: 15,
      },
      {
        title: 'Unit 1.3: Basic Numbers & Age',
        description: 'Count from 1 to 100, exchange phone numbers, and state your age.',
        chapterId: chapters[0]._id,
        courseId: course._id,
        sequenceOrder: 3,
        focusSkill: 'reading',
        durationMinutes: 10,
      },
      {
        title: 'Unit 1.4: Common Courtesy & Polite Phrases',
        description: 'Use please, thank you, excuse me, and apologize properly (Por favor, Gracias, Con permiso).',
        chapterId: chapters[0]._id,
        courseId: course._id,
        sequenceOrder: 4,
        focusSkill: 'writing',
        durationMinutes: 10,
      },

      // Chapter 2 Units
      {
        title: 'Unit 2.1: Coffee Shop & Cafe Essentials',
        description: 'Order espresso, coffee with milk, pastries, and snacks at a local cafeteria.',
        chapterId: chapters[1]._id,
        courseId: course._id,
        sequenceOrder: 1,
        focusSkill: 'reading',
        durationMinutes: 15,
      },
      {
        title: 'Unit 2.2: Ordering Food in a Restaurant',
        description: 'Read a menu, ask for table recommendations, and order tapas and main dishes.',
        chapterId: chapters[1]._id,
        courseId: course._id,
        sequenceOrder: 2,
        focusSkill: 'speaking',
        durationMinutes: 20,
      },
      {
        title: 'Unit 2.3: Settle the Bill & Currency',
        description: 'Ask for the bill, discuss payment options, and calculate tips in Euros/Pesos.',
        chapterId: chapters[1]._id,
        courseId: course._id,
        sequenceOrder: 3,
        focusSkill: 'listening',
        durationMinutes: 15,
      },
      {
        title: 'Unit 2.4: Dietary Preferences & Allergies',
        description: 'Communicate vegetarian, vegan, and gluten allergies with restaurant staff.',
        chapterId: chapters[1]._id,
        courseId: course._id,
        sequenceOrder: 4,
        focusSkill: 'writing',
        durationMinutes: 15,
      },

      // Chapter 3 Units
      {
        title: 'Unit 3.1: Asking for Directions',
        description: 'Understand left, right, straight ahead, street names, and landmarks.',
        chapterId: chapters[2]._id,
        courseId: course._id,
        sequenceOrder: 1,
        focusSkill: 'speaking',
        durationMinutes: 20,
      },
      {
        title: 'Unit 3.2: Metro, Bus & Train Transit',
        description: 'Purchase tickets, understand schedule announcements, and find platforms.',
        chapterId: chapters[2]._id,
        courseId: course._id,
        sequenceOrder: 2,
        focusSkill: 'listening',
        durationMinutes: 15,
      },
      {
        title: 'Unit 3.3: Hotel Check-In & Reservations',
        description: 'Confirm a booking, request extra amenities, and check out.',
        chapterId: chapters[2]._id,
        courseId: course._id,
        sequenceOrder: 3,
        focusSkill: 'reading',
        durationMinutes: 20,
      },
      {
        title: 'Unit 3.4: Emergency & Medical Assistance',
        description: 'Ask for help, locate a pharmacy, and describe basic symptoms.',
        chapterId: chapters[2]._id,
        courseId: course._id,
        sequenceOrder: 4,
        focusSkill: 'writing',
        durationMinutes: 15,
      },
    ];

    const units = await Unit.insertMany(unitsData);

    // 4. Create Prompts (Sample interactive exercises for Units)
    console.log('[Seed Script] Creating Unit Prompts...');
    const promptsData = [
      {
        unitId: units[0]._id,
        type: 'audio_repeat',
        question: 'Listen and repeat the greeting: "¡Buenos días! ¿Cómo estás?"',
        expectedAnswer: 'Buenos días, ¿cómo estás?',
        skill: 'speaking',
        points: 10,
      },
      {
        unitId: units[0]._id,
        type: 'multiple_choice',
        question: 'Which of the following is an informal farewell?',
        expectedAnswer: 'Hasta luego',
        options: ['Hasta luego', 'Buenos días', 'Mucho gusto', 'Por favor'],
        skill: 'reading',
        points: 10,
      },
      {
        unitId: units[1]._id,
        type: 'text_translation',
        question: 'Translate to Spanish: "My name is Alex and I am a student."',
        expectedAnswer: 'Me llamo Alex y soy estudiante.',
        skill: 'writing',
        points: 15,
      },
      {
        unitId: units[5]._id,
        type: 'audio_repeat',
        question: 'Listen and practice ordering: "Quisiera una paella de mariscos, por favor."',
        expectedAnswer: 'Quisiera una paella de mariscos, por favor.',
        skill: 'speaking',
        points: 15,
      },
    ];
    await Prompt.insertMany(promptsData);

    // 5. Create Demo Learner ("Alex Rivera")
    console.log('[Seed Script] Creating Demo Learner...');
    const demoUser = await User.create({
      name: 'Alex Rivera',
      email: 'alex@lingotran.com',
      password: 'password123', // Will be automatically hashed by pre-save hook!
      targetLanguage: 'Spanish',
      currentCourseId: course._id,
      role: 'learner',
    });

    // 6. Create Learner Progress
    // Curriculum state: 7 Completed, 3 In-Progress, 2 Yet-to-Start
    console.log('[Seed Script] Creating Learner Progress Records...');
    const progressRecords = [
      // Completed Units (7)
      { userId: demoUser._id, unitId: units[0]._id, courseId: course._id, status: 'completed', scorePercentage: 95, completedAt: new Date(Date.now() - 7 * 86400000) },
      { userId: demoUser._id, unitId: units[1]._id, courseId: course._id, status: 'completed', scorePercentage: 90, completedAt: new Date(Date.now() - 5 * 86400000) },
      { userId: demoUser._id, unitId: units[2]._id, courseId: course._id, status: 'completed', scorePercentage: 100, completedAt: new Date(Date.now() - 4 * 86400000) },
      { userId: demoUser._id, unitId: units[3]._id, courseId: course._id, status: 'completed', scorePercentage: 85, completedAt: new Date(Date.now() - 3 * 86400000) },
      { userId: demoUser._id, unitId: units[4]._id, courseId: course._id, status: 'completed', scorePercentage: 92, completedAt: new Date(Date.now() - 2 * 86400000) },
      { userId: demoUser._id, unitId: units[5]._id, courseId: course._id, status: 'completed', scorePercentage: 88, completedAt: new Date(Date.now() - 1 * 86400000) },
      { userId: demoUser._id, unitId: units[6]._id, courseId: course._id, status: 'completed', scorePercentage: 94, completedAt: new Date(Date.now() - 12 * 3600000) },

      // In Progress Units (3)
      { userId: demoUser._id, unitId: units[7]._id, courseId: course._id, status: 'in_progress', scorePercentage: 50, completedAt: null },
      { userId: demoUser._id, unitId: units[8]._id, courseId: course._id, status: 'in_progress', scorePercentage: 40, completedAt: null },
      { userId: demoUser._id, unitId: units[9]._id, courseId: course._id, status: 'in_progress', scorePercentage: 25, completedAt: null },

      // Yet to Start Units (2)
      { userId: demoUser._id, unitId: units[10]._id, courseId: course._id, status: 'yet_to_start', scorePercentage: 0, completedAt: null },
      { userId: demoUser._id, unitId: units[11]._id, courseId: course._id, status: 'yet_to_start', scorePercentage: 0, completedAt: null },
    ];
    await Progress.insertMany(progressRecords);

    // 7. Create Recent Activity Log
    console.log('[Seed Script] Creating Activity Timeline Logs...');
    const activitiesData = [
      {
        userId: demoUser._id,
        unitId: units[6]._id,
        courseId: course._id,
        activityType: 'unit_completed',
        skill: 'listening',
        scorePercentage: 94,
        timeSpentSeconds: 900,
        timestamp: new Date(Date.now() - 2 * 3600000), // 2 hours ago
      },
      {
        userId: demoUser._id,
        unitId: units[5]._id,
        courseId: course._id,
        activityType: 'unit_completed',
        skill: 'speaking',
        scorePercentage: 88,
        timeSpentSeconds: 1200,
        timestamp: new Date(Date.now() - 24 * 3600000), // 1 day ago
      },
      {
        userId: demoUser._id,
        unitId: units[4]._id,
        courseId: course._id,
        activityType: 'unit_completed',
        skill: 'reading',
        scorePercentage: 92,
        timeSpentSeconds: 780,
        timestamp: new Date(Date.now() - 48 * 3600000), // 2 days ago
      },
      {
        userId: demoUser._id,
        unitId: units[3]._id,
        courseId: course._id,
        activityType: 'unit_completed',
        skill: 'writing',
        scorePercentage: 85,
        timeSpentSeconds: 650,
        timestamp: new Date(Date.now() - 72 * 3600000), // 3 days ago
      },
      {
        userId: demoUser._id,
        unitId: units[2]._id,
        courseId: course._id,
        activityType: 'unit_completed',
        skill: 'reading',
        scorePercentage: 100,
        timeSpentSeconds: 600,
        timestamp: new Date(Date.now() - 96 * 3600000), // 4 days ago
      },
    ];
    await Activity.insertMany(activitiesData);

    console.log('================================================================');
    console.log('✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log(`- Course: "${course.title}" (${course.totalUnits} units)`);
    console.log(`- Chapters: ${chapters.length} generated`);
    console.log(`- Units: ${units.length} generated`);
    console.log(`- Demo Learner: ${demoUser.name} (${demoUser.email})`);
    console.log(`- Progress: 7 Completed, 3 In-Progress, 2 Yet-to-Start (58% Overall)`);
    console.log(`- Activities: ${activitiesData.length} timeline events`);
    console.log('================================================================');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('[Seed Error] Failed to seed database:', error);
    process.exit(1);
  }
};

seedDatabase();

