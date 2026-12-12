export type LaneType = 'backlog' | 'in_progress' | 'review' | 'done';
export type PriorityType = 'low' | 'medium' | 'high' | 'urgent';
export type ThemeMode = 'dark' | 'light';
export type AccentColor = string;
export type AppTab = 'table' | 'dashboard' | 'kanban' | 'calendar' | 'pomodoro' | 'automations';

export type PomodoroMode = 'focus' | 'shortBreak' | 'longBreak';
export type PomodoroBackdropPattern = 'clean' | 'horizon' | 'grid';

export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  soundEnabled: boolean;
  themeId: string;
  customBgColor: string;
  customAccentColor: string;
  backdropPattern: PomodoroBackdropPattern;
}


export interface DashboardCustomization {
  themeMode: ThemeMode;
  accentColor: string; // Hex shade, e.g. '#38bdf8'
  accentLabel?: string; // Display label, e.g. 'Sky 400 (Vibrant)'
  density: 'comfortable' | 'compact';

  visibleWidgets: {
    kpiVelocity: boolean;
    kpiUrgent: boolean;
    kpiCalendar: boolean;
    kpiAutomations: boolean;
    taskVelocityChart: boolean;
    resourceAllocation: boolean;
    upcomingTimeline: boolean;
    morningDigest: boolean;
    workflowBreakdown: boolean;
    automationsHeartbeat: boolean;
  };
  widgetOrder?: string[];
  kpiOrder?: string[];
  kanbanLaneOrder?: LaneType[];
  tableColumnOrder?: string[];
}



export interface Assignee {
  name: string;
  email?: string;
  role: string;
  avatar?: string;
  initials: string;
}

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  ownerEmail: string;
  memberEmails: string[];
  shareEnabled?: boolean;
  shareToken?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface WorkspaceShare {
  token: string;
  workspaceId: string;
  workspaceName: string;
  ownerId: string;
  active: boolean;
  createdAt: string;
}

export interface SavedWorkspaceShare {
  workspaceId: string;
  shareToken: string;
  workspaceName: string;
  savedAt: string;
}

export interface WorkspaceMember {
  id: string;
  email: string;
  name: string;
  role: string;
  workspaceRole: 'owner' | 'member';
  initials: string;
  avatar?: string;
  uid?: string;
  addedBy: string;
  addedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  lane: LaneType;
  priority: PriorityType;
  originalPriority?: PriorityType;
  deadline: string; // ISO date-time string
  estimatedHours: number;
  assignee: Assignee;
  tags: string[];
  syncedToCalendar: boolean;
  calendarEventId?: string;
  calendarEventUrl?: string;
  escalated: boolean;
  email48hSent?: boolean;
  email24hSent?: boolean;
  createdAt: string;
  completedAt?: string;
  createdBy?: string;
}

export interface AutomationPreferences {
  notify24Hours: boolean;
  notify1Hour: boolean;
  autoEscalateOverdue: boolean;
  autoEscalateHoursThreshold: number; // e.g. 4 hours
  morningDigest: boolean;
  morningDigestTime: string; // "08:30"
  calendarReminderMinutes: number; // 10, 30, 60
  emailUpdatesEnabled: boolean;
  recipientEmail: string;
  customReminderMessage?: string;
  audioChimesEnabled: boolean;
  remindCalendarExternalEvents?: boolean; // Send email/in-app reminders for user's personal Google Calendar events not in task list
}

export interface AutomationLog {
  id: string;
  ruleName: string;
  taskId?: string;
  taskTitle?: string;
  triggeredAt: string;
  status: 'success' | 'warning' | 'info';
  details: string;
}

export interface InAppNotification {
  id: string;
  type: 'warning_24h' | 'emergency_1h' | 'escalation' | 'calendar_sync' | 'morning_digest' | 'email_sent';
  title: string;
  message: string;
  taskId?: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export interface GoogleCalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: { dateTime?: string; date?: string };
  end: { dateTime?: string; date?: string };
  htmlLink?: string;
  isTaskSynced?: boolean;
}

