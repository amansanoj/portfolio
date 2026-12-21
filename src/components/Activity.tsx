import { formatDate } from '../lib/date';
import { useEffect, useState } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import data from '../generated/activity.json';

type Commit = { repo: string; message: string; sha: string; url: string; date: string; cached?: boolean };
const activity: Commit | null = data;
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

function Timestamp({ date }: { date: string }) {
  const dateLabel = formatDate(date, true);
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
  return <time title={dateLabel + ' UTC'} dateTime={date}>{label}</time>;
}

export function Activity() {
  return <section className="activity" aria-labelledby="building">
    <h2 id="building">Currently building</h2>
    <div>
      {activity ? <div className="latest-commit">
        <a className="activity-repository" href={`https://github.com/${activity.repo}`}>
          {activity.repo} <ArrowUpRight aria-hidden/>
        </a>
        <p className="activity-subject">{activity.message}</p>
        <small>
          <a href={activity.url} aria-label={`Commit ${activity.sha.slice(0, 7)}`}>
            <code>{activity.sha.slice(0, 7)}</code> <ArrowUpRight aria-hidden/>
          </a> · <Timestamp date={activity.date}/>{activity.cached && ' · Previously discovered'}
        </small>
      </div> : <p className="activity-subject">No verified public activity in the last 24 hours.</p>}
      <a className="activity-profile" href="https://github.com/amansanoj">My GitHub activity <ArrowUpRight aria-hidden/></a>
    </div>
  </section>;
}
