import React from 'react';
import { Users, UserCheck, UserX, Calendar, Clock, Home } from 'lucide-react';

const iconMap = {
  Users,
  UserCheck,
  UserX,
  Calendar,
  Clock,
  Home,
};

const StatCard = ({ title, value, subtext, subtextColor, icon, iconBg }) => {
  const IconComponent = iconMap[icon] || Users;

  return (
    <div className="app-card p-4 hover:border-[#00B8B0]/60 transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
          <IconComponent size={20} />
        </div>
        <div>
          <div className="text-xs font-semibold text-[#53758A] dark:text-[#A9C4D5]">{title}</div>
          <div className="text-2xl font-black text-[#082B40] dark:text-white tracking-tight leading-none mt-1">
            {value}
          </div>
        </div>
      </div>
      <div className={`text-xs font-bold mt-3 ${subtextColor}`}>{subtext}</div>
    </div>
  );
};

export default StatCard;
