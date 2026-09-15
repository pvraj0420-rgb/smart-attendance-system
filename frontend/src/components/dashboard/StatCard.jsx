import React from 'react';
import { Users, UserCheck, UserX, Calendar, Clock, Home } from 'lucide-react';

const iconMap = {
  Users,
  UserCheck,
  UserX,
  Calendar,
  Clock,
  Home
};

const StatCard = ({ title, value, subtext, subtextColor, icon, iconBg }) => {
  const IconComponent = iconMap[icon] || Users;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
          <IconComponent size={20} />
        </div>
        <div>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{title}</div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none mt-1">
            {value}
          </div>
        </div>
      </div>
      <div className={`text-xs font-bold mt-3 ${subtextColor}`}>
        {subtext}
      </div>
    </div>
  );
};

export default StatCard;
