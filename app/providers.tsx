"use client";

import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, createConfig } from "wagmi";
import { base, mainnet } from "wagmi/chains";
import miniAppConnector from "@farcaster/miniapp-wagmi-connector";

const config = createConfig({
  chains: [mainnet, base],
  connectors: [miniAppConnector()],
  transports: {
    [mainnet.id]: http(),
    [base.id]: http(),
  },
});

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  // sdk.actions.ready()는 UserAuthorization 컴포넌트에서 호출됨
  // 여기서는 providers 설정만 수행
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
