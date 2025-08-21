import { addDays, addHours, parseISO } from 'date-fns';

export const categorizeItem = (text) => {
  const lowerText = text.toLowerCase();
  
  // Task keywords and patterns
  const taskPatterns = [
    /\b(call|phone|email|text|message|contact)\b/,
    /\b(buy|purchase|get|pick up|grab|order)\b/,
    /\b(do|complete|finish|work on|start)\b/,
    /\b(schedule|book|arrange|plan)\b/,
    /\b(fix|repair|update|install)\b/,
    /\b(send|submit|deliver|return)\b/,
    /\b(clean|organize|tidy)\b/,
    /\b(pay|bill|invoice)\b/
  ];

  // Idea keywords and patterns
  const ideaPatterns = [
    /\b(idea|concept|thought|brainstorm)\b/,
    /\b(feature|improvement|enhancement)\b/,
    /\b(design|create|build|develop)\b/,
    /\b(inspiration|creative|innovative)\b/,
    /\b(what if|maybe|could|should)\b/,
    /\b(project|app|website|product)\b/
  ];

  // Reminder keywords and patterns
  const reminderPatterns = [
    /\b(remind|remember|don't forget)\b/,
    /\b(tomorrow|today|next week|later)\b/,
    /\b(at \d|by \d|\d(am|pm))\b/,
    /\b(birthday|anniversary|appointment)\b/,
    /\b(meeting|event|deadline)\b/,
    /\b(expires|due|ends)\b/
  ];

  // Time-based patterns for due dates
  const timePatterns = {
    today: /\b(today|now|asap)\b/,
    tomorrow: /\b(tomorrow|tmrw)\b/,
    nextWeek: /\b(next week|next monday|next tuesday|next wednesday|next thursday|next friday)\b/,
    thisWeek: /\b(this week|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/,
    specific: /\b(at \d{1,2}(:\d{2})?\s?(am|pm)|by \d{1,2}(:\d{2})?\s?(am|pm)|\d{1,2}\/\d{1,2})\b/
  };

  let category = 'note'; // default
  let dueDate = null;

  // Categorize based on patterns
  if (taskPatterns.some(pattern => pattern.test(lowerText))) {
    category = 'task';
  } else if (ideaPatterns.some(pattern => pattern.test(lowerText))) {
    category = 'idea';
  } else if (reminderPatterns.some(pattern => pattern.test(lowerText))) {
    category = 'reminder';
  }

  // Extract due date if present
  if (timePatterns.today.test(lowerText)) {
    dueDate = new Date().toISOString();
  } else if (timePatterns.tomorrow.test(lowerText)) {
    dueDate = addDays(new Date(), 1).toISOString();
  } else if (timePatterns.nextWeek.test(lowerText)) {
    dueDate = addDays(new Date(), 7).toISOString();
  } else if (timePatterns.thisWeek.test(lowerText)) {
    // Default to end of week if no specific day mentioned
    dueDate = addDays(new Date(), 3).toISOString();
  }

  // Extract specific times
  const timeMatch = lowerText.match(/\b(\d{1,2})(:\d{2})?\s?(am|pm)\b/);
  if (timeMatch && dueDate) {
    const hour = parseInt(timeMatch[1]);
    const minute = timeMatch[2] ? parseInt(timeMatch[2].substring(1)) : 0;
    const isPM = timeMatch[3] === 'pm';
    
    const dueDateObj = new Date(dueDate);
    dueDateObj.setHours(isPM && hour !== 12 ? hour + 12 : hour, minute, 0, 0);
    dueDate = dueDateObj.toISOString();
  }

  // If it's a reminder or task with time context, make it a reminder
  if ((category === 'task' || category === 'note') && dueDate) {
    category = 'reminder';
  }

  return {
    text: text.trim(),
    category,
    dueDate,
    priority: determinePriority(lowerText),
    tags: extractTags(lowerText)
  };
};

const determinePriority = (text) => {
  const urgentWords = ['urgent', 'asap', 'immediately', 'important', 'critical', 'emergency'];
  const highWords = ['soon', 'quick', 'fast', 'priority'];
  
  if (urgentWords.some(word => text.includes(word))) {
    return 'high';
  } else if (highWords.some(word => text.includes(word))) {
    return 'medium';
  }
  return 'low';
};

const extractTags = (text) => {
  // Extract hashtags if any
  const hashtags = text.match(/#\w+/g) || [];
  
  // Extract context-based tags
  const contextTags = [];
  if (text.includes('work') || text.includes('office')) contextTags.push('work');
  if (text.includes('home') || text.includes('house')) contextTags.push('home');
  if (text.includes('personal')) contextTags.push('personal');
  if (text.includes('health') || text.includes('doctor')) contextTags.push('health');
  if (text.includes('finance') || text.includes('money') || text.includes('pay')) contextTags.push('finance');
  
  return [...hashtags.map(tag => tag.substring(1)), ...contextTags];
};