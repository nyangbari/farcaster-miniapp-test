"use client";

import { useEffect, useState } from "react";
import { sdk } from "@farcaster/miniapp-sdk";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { User } from "@/app/_types";
import { UI_MESSAGES } from "@/app/_lib/constants";
import { fetchUserProfile } from "@/app/_lib/api";
import LoadingSpinner from "@/app/_components/LoadingSpinner";
import AppHeader from "@/app/_components/AppHeader";
import AuthSection from "@/app/_components/AuthSection";
import WalletSection from "@/app/_components/WalletSection";

// SDK 타입을 any로 캐스팅하여 타입 문제 완전히 우회
const miniappSdk = sdk as any;

export default function UserAuthorization() {
  const [isSDKLoaded, setIsSDKLoaded] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isInMiniApp, setIsInMiniApp] = useState(false);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  useEffect(() => {
    const initSDK = async () => {
      try {
        const inMiniApp = await miniappSdk.isInMiniApp();
        setIsInMiniApp(inMiniApp);

        // MiniApp 내부에서만 context로부터 사용자 정보를 자동으로 가져옴
        if (inMiniApp) {
          const contextUser = miniappSdk.context?.user;
          
          if (contextUser) {
            setUser({
              fid: contextUser.fid,
              username: contextUser.username,
              displayName: contextUser.displayName,
              pfpUrl: contextUser.pfpUrl,
            });
          }
        }

        setIsSDKLoaded(true);
        await miniappSdk.actions.ready();
      } catch (error) {
        console.error(UI_MESSAGES.errors.sdkInitFailed, error);
        setIsSDKLoaded(true);
        try {
          await miniappSdk.actions.ready();
        } catch (readyError) {
          console.error("Failed to call sdk.actions.ready():", readyError);
        }
      }
    };

    initSDK();
  }, []);

  // 백엔드 API를 호출해야 하는 경우에만 사용
  const fetchDetailedProfile = async () => {
    try {
      setIsLoadingProfile(true);
      if (!isInMiniApp) {
        alert(UI_MESSAGES.errors.notInFarcaster);
        return;
      }

      // QuickAuth 토큰을 사용하여 백엔드에서 추가 사용자 정보 가져오기
      const { token } = await miniappSdk.quickAuth.getToken();
      const userData = await fetchUserProfile(token);
      
      setUser((prev) => ({
        ...prev,
        token,
        ...userData,
      }));
    } catch (error) {
      console.error("Failed to fetch detailed profile:", error);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  if (!isSDKLoaded) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <AppHeader isInMiniApp={isInMiniApp} />

      <div className="space-y-6">
        <AuthSection
          user={user}
          isLoadingProfile={isLoadingProfile}
          onFetchDetailedProfile={fetchDetailedProfile}
        />

        <WalletSection
          isConnected={isConnected}
          address={address}
          onConnect={() => connect({ connector: connectors[0] })}
          onDisconnect={() => disconnect()}
        />
      </div>
    </>
  );
}
