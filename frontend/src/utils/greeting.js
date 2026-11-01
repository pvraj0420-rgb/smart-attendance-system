/**
 * Dynamic Time-Based Greeting Utility
 * Calculates greeting (Morning, Afternoon, Evening, Night) based on the user's local clock.
 */
export const getTimeGreeting = (name = 'User') => {
  const hour = new Date().getHours();
  let greeting = 'Good Morning';
  let emoji = '🌅';
  let subtitle = "Here's what's happening with your organization today.";

  if (hour >= 5 && hour < 12) {
    greeting = 'Good Morning';
    emoji = '🌅';
    subtitle = 'Start your day with productive focus and real-time attendance insights.';
  } else if (hour >= 12 && hour < 17) {
    greeting = 'Good Afternoon';
    emoji = '☀️';
    subtitle = 'Keep up the momentum! Here is your afternoon workforce update.';
  } else if (hour >= 17 && hour < 22) {
    greeting = 'Good Evening';
    emoji = '🌇';
    subtitle = "Review today's operations, completed hours, and pending requests.";
  } else {
    greeting = 'Good Night';
    emoji = '🌙';
    subtitle = 'Working late? Remember to verify all punches and clock out when done.';
  }

  const firstName = name ? name.split(' ')[0] : 'User';

  return {
    greeting,
    emoji,
    subtitle,
    title: `${greeting}, ${firstName}! ${emoji}`,
  };
};

export default getTimeGreeting;
