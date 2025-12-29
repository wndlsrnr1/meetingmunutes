import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, User as UserIcon, ChevronDown } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { clearUser } from '../../store/slices/userSlice';

export function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.user.currentUser);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(clearUser());
    navigate('/login');
  };

  const menuItems = [
    { label: '프로필', path: '/profile' },
    { label: '회의록 양식', path: '/templates' },
    { label: '비밀번호 변경', path: '/password' },
    { label: '크레딧', path: '/credit' },
    { label: '사용내역', path: '/usage' },
    { label: '회의기록', path: '/records' },
  ];

  if (!user) return null;

  return (
    <header className="fixed top-0 left-0 right-0 bg-card shadow-md z-50">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        {/* Logo */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity"
        >
          <div className="w-12 h-12 bg-brand-primary rounded-full flex items-center justify-center">
            <span className="text-white text-2xl">📝</span>
          </div>
          <span className="text-brand-primary hidden sm:inline">회의록 AI</span>
        </button>

        {/* User Menu */}
        <div className="flex items-center gap-3">
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="flex items-center gap-2 hover:bg-neutral-100 rounded-full p-2 transition-colors"
            >
              <div className="w-10 h-10 bg-brand-primary-light rounded-full flex items-center justify-center">
                {user.profileImage ? (
                  <img src={user.profileImage} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <UserIcon className="w-6 h-6 text-brand-primary" />
                )}
              </div>
              <span className="text-neutral-700 hidden md:inline">{user.name}</span>
              <ChevronDown className="w-4 h-4 text-neutral-600 hidden md:inline" />
            </button>

            {/* Dropdown Menu */}
            {showMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-card rounded-lg shadow-xl border border-neutral-200 overflow-hidden">
                <div className="p-4 bg-neutral-50 border-b border-neutral-200">
                  <p className="text-neutral-900 truncate">{user.name}</p>
                  <p className="text-neutral-600 break-all">{user.email}</p>
                </div>
                <div className="py-2">
                  {menuItems.map((item) => (
                    <button
                      key={item.path}
                      onClick={() => {
                        navigate(item.path);
                        setShowMenu(false);
                      }}
                      className={`w-full text-left px-4 py-2 hover:bg-brand-primary-light transition-colors ${
                        location.pathname === item.path ? 'bg-brand-primary-light text-brand-primary' : 'text-neutral-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="w-10 h-10 bg-error-light rounded-full flex items-center justify-center hover:bg-error/20 transition-colors"
            title="로그아웃"
          >
            <LogOut className="w-5 h-5 text-error" />
          </button>
        </div>
      </div>
    </header>
  );
}
