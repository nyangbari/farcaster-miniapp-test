import { User } from '@/app/_types';
import { UI_MESSAGES } from '@/app/_lib/constants';

interface AuthSectionProps {
  user: User | null;
  isLoadingProfile: boolean;
  onFetchDetailedProfile: () => void;
}

export default function AuthSection({ 
  user, 
  isLoadingProfile,
  onFetchDetailedProfile 
}: AuthSectionProps) {
  return (
    <div className="text-center">
      <h2 className="text-lg font-semibold mb-3">
        Farcaster Authentication
      </h2>
      {user ? (
        <div>
          <p className="text-green-600 mb-2">✓ Authenticated</p>
          
          {/* Context로부터 가져온 기본 사용자 정보 표시 */}
          <div className="mb-4">
            {user.displayName && (
              <p className="text-gray-800 font-medium mb-1">{user.displayName}</p>
            )}
            {user.username && (
              <p className="text-gray-600 mb-1">@{user.username}</p>
            )}
            {user.fid && (
              <p className="text-sm text-gray-500 mb-2">FID: {user.fid}</p>
            )}
            {user.pfpUrl && (
              <img 
                src={user.pfpUrl} 
                alt="Profile" 
                className="w-16 h-16 rounded-full mx-auto mb-2"
              />
            )}
          </div>

          {/* 백엔드 API 호출이 필요한 경우 상세 정보 로드 버튼 */}
          {!user.token && (
            <button
              onClick={onFetchDetailedProfile}
              disabled={isLoadingProfile}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-3"
            >
              {isLoadingProfile ? 'Loading...' : 'Load Detailed Profile (API)'}
            </button>
          )}

          {/* 상세 정보 표시 */}
          {user.token && (
            <details className="text-left">
              <summary className="cursor-pointer text-sm text-blue-600 hover:text-blue-800">
                View Raw Data
              </summary>
              <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-w-sm mx-auto text-black mt-2">
                {JSON.stringify(user, null, 2)}
              </pre>
            </details>
          )}
        </div>
      ) : (
        <div>
          <p className="text-gray-600 mb-2">
            User information will be automatically loaded in MiniApp
          </p>
          <p className="text-sm text-gray-500">
            Open this app in Warpcast or other Farcaster clients
          </p>
        </div>
      )}
    </div>
  );
}
