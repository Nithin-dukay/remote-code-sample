# Smart To-Do App

An intelligent task management application with AI-powered priority suggestions and smart scheduling capabilities.

## Features

### 🎯 Smart Priority System
- Automatic priority calculation based on:
  - **Urgency**: Time until due date
  - **Importance**: User-set priority + keyword analysis
  - **Effort**: Estimated time to complete
- Real-time priority scores (0-100)
- Visual priority badges with color coding

### 📅 Intelligent Scheduling
- AI-powered schedule suggestions
- Optimal time slot recommendations
- Considers deadlines, task duration, and priority
- Automatic break time allocation
- Best time-of-day suggestions for each task

### 📊 Productivity Analytics
- Completion rate tracking
- Average completion time
- Daily task completion stats
- High-priority task tracking
- Productivity trend analysis (improving/stable/declining)

### ✨ Rich Task Management
- Full CRUD operations (Create, Read, Update, Delete)
- Task status tracking (To Do, In Progress, Completed)
- Due date and time estimation
- Tag-based organization
- Advanced filtering and sorting
- Search functionality

### 🎨 Modern UI/UX
- Clean, responsive design with Tailwind CSS
- Gradient backgrounds and smooth transitions
- Real-time task suggestions
- Intuitive drag-and-drop interface
- Mobile-friendly layout

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Date Handling**: date-fns
- **Storage**: Local Storage API

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
```

### Production

```bash
npm start
```

## How It Works

### Priority Calculation Algorithm

The app uses a weighted scoring system:

```
Priority Score = (Urgency × 0.4) + (Importance × 0.35) + (Effort × 0.25)
```

- **Urgency Score**: Based on time until due date (0-100)
  - Overdue: 100
  - Due today: 90
  - Due in 2-3 days: 70
  - Due this week: 50
  - Due in 2 weeks: 30
  - Due later: 10

- **Importance Score**: Based on user priority + keyword detection (0-100)
  - Urgent: 100
  - High: 75
  - Medium: 50
  - Low: 25
  - +20 bonus for urgent keywords (ASAP, critical, urgent, etc.)

- **Effort Score**: Based on estimated time (0-100)
  - ≤15 min: 80
  - ≤30 min: 70
  - ≤60 min: 60
  - ≤120 min: 40
  - ≤240 min: 20
  - >240 min: 10

### Smart Scheduling

The scheduling engine:
1. Sorts tasks by calculated priority
2. Allocates time slots during work hours (9 AM - 5 PM)
3. Adds 15-minute breaks between tasks
4. Moves to next day if tasks don't fit
5. Provides contextual scheduling reasons

## Project Structure

```
/vercel/sandbox/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main dashboard
│   └── globals.css         # Global styles
├── components/
│   ├── TaskForm.tsx        # Task creation/editing form
│   ├── TaskItem.tsx        # Individual task display
│   ├── PriorityBadge.tsx   # Priority indicator
│   ├── ScheduleView.tsx    # Smart schedule display
│   └── Analytics.tsx       # Productivity analytics
├── lib/
│   ├── types.ts            # TypeScript interfaces
│   ├── storage.ts          # Local storage utilities
│   ├── utils.ts            # Helper functions
│   ├── priorityEngine.ts   # Priority calculation
│   ├── schedulingEngine.ts # Scheduling algorithm
│   └── analytics.ts        # Analytics calculations
└── package.json
```

## Usage Tips

1. **Create Tasks**: Click "New Task" and fill in details
2. **Set Priorities**: Choose a base priority level (the app will calculate the final score)
3. **Add Due Dates**: Help the app prioritize urgent tasks
4. **Estimate Time**: Accurate estimates improve scheduling
5. **Use Tags**: Organize tasks by category (work, personal, etc.)
6. **Check Schedule**: View AI-generated schedule suggestions
7. **Monitor Analytics**: Track your productivity trends

## Features in Detail

### Task Suggestions
Each task displays smart suggestions:
- Priority-based recommendations
- Best time of day to work on it
- Ideal time block duration

### Keyword Detection
The app detects urgent keywords in task titles/descriptions:
- urgent, ASAP, critical, emergency, immediately
- deadline, important, priority, crucial, vital

### Productivity Trends
Analytics track your performance over time:
- **Improving**: Completing tasks faster
- **Stable**: Consistent performance
- **Declining**: Taking longer to complete tasks

## License

ISC
