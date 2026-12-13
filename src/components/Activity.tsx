import { useEffect, useState } from 'react';
import { ArrowUpRight, GitCommit } from '@phosphor-icons/react';
import data from '../generated/activity.json';

type Commit = { repo: string; message: string; sha: string; url: string; date: string };
const activity: Commit | null = data;
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

function Timestamp({ date }: { date: string }) {
  const dateLabel = dateFormat.format(new Date(date));
  const [label, setLabel] = useState(dateLabel);
  useEffect(() => {
    const update = () => {
      const seconds = Math.max(0, (Date.now() - Date.parse(date)) / 1000);
      for (const [unit, duration] of [['year',31536000],['month',2592000],['day',86400],['hour',3600],['minute',60]] as const) {
        if (seconds >= duration) return setLabel(relative.format(-Math.floor(seconds / duration), unit));
      }
      setLabel('just now');
    };
    update();
    const timer = setInterval(update, 60000);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [date]);
  return <time title={dateLabel} dateTime={date}>{label}</time>;
}

export function Activity() {
  return <section className="activity" aria-labelledby="building">
    <h2 id="building">Currently building</h2>
    <div>
      {activity && <a className="latest-commit" href={activity.url}>
        <span><GitCommit aria-hidden/> {activity.repo} <ArrowUpRight aria-hidden/></span>
        <strong>{activity.message}</strong>
        <small>Public commit <code>{activity.sha.slice(0,7)}</code> · <Timestamp date={activity.date}/></small>
      </a>}
      <a className="activity-profile" href="https://github.com/amansanoj">My GitHub activity <ArrowUpRight aria-hidden/></a>
    </div>
  </section>;
}
