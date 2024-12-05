import React from 'react'
import KeysProvider from './keys';
import MultisigAddressProvider from './multisig';
import RemoteDataProvider from './remote-data';
import RavenProvider from './raven';
import RavenProviderWrapper from './raven-wrapper';
import PWAProvider from './pwa';
import RelaysProvider from './relays';

const Providers = (props: { children: React.ReactNode }) => {
    return (
        <KeysProvider>
            <RelaysProvider>
                <RemoteDataProvider>
                    <RavenProviderWrapper>
                        {/* <PWAProvider> */}
                            {props.children}
                        {/* </PWAProvider> */}
                    </RavenProviderWrapper>
                </RemoteDataProvider>
            </RelaysProvider>
        </KeysProvider>                               
    );
}

export default Providers;

