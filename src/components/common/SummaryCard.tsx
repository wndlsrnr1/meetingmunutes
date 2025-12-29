interface SummaryCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: 'blue' | 'purple' | 'indigo' | 'green' | 'red';
}

const colorClasses = {
  blue: 'from-blue-50 to-blue-100 text-blue-600 text-blue-900',
  purple: 'from-purple-50 to-purple-100 text-purple-600 text-purple-900',
  indigo: 'from-indigo-50 to-indigo-100 text-indigo-600 text-indigo-900',
  green: 'from-green-50 to-green-100 text-green-600 text-green-900',
  red: 'from-red-50 to-red-100 text-red-600 text-red-900',
};

export default function SummaryCard({ icon, label, value, color }: SummaryCardProps) {
  const [bgGradient, iconColor, labelColor] = colorClasses[color].split(' ');

  return (
    <div className={`p-6 bg-gradient-to-br ${bgGradient} rounded-xl`}>
      <div className="flex items-center gap-3 mb-2">
        <div className={iconColor}>{icon}</div>
        <span className={labelColor}>{label}</span>
      </div>
      <p className={`text-3xl ${iconColor}`}>{value}</p>
    </div>
  );
}
