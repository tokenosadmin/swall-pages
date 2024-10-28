import React from 'react'
import KeysProvider from './keys';
import MultisigAddressProvider from './multisig';
import RemoteDataProvider from './remote-data';
import RavenProvider from './raven';
import RavenProviderWrapper from './raven-wrapper';
import PWAProvider from './pwa';

const Providers = (props: { children: React.ReactNode }) => {
    return (
        // <KeysProvider>
            <RemoteDataProvider>
                <RavenProviderWrapper>
                    {/* <PWAProvider> */}
                        {props.children}
                    {/* </PWAProvider> */}
                </RavenProviderWrapper>
            </RemoteDataProvider>
        // </KeysProvider>                               
    );
}

export default Providers;

