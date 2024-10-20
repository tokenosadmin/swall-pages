import dynamic from 'next/dynamic';

const RavenProvider = dynamic(() => import('./raven'), {
  ssr: false,
});

const RavenProviderWrapper = ({ children }: { children: React.ReactNode }) => {
  return <RavenProvider>{children}</RavenProvider>;
};

export default RavenProviderWrapper;