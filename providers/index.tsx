import React from 'react'
import KeysProvider from './keys';
import MultisigAddressProvider from './multisig';
import RemoteDataProvider from './remote-data';
import RavenProvider from './raven';
import RavenProviderWrapper from './raven-wrapper';

const Providers = (props: { children: React.ReactNode }) => {
    return (
        <KeysProvider>
            <RemoteDataProvider>
                <RavenProviderWrapper>
                    {props.children}
                </RavenProviderWrapper>
            </RemoteDataProvider>
        </KeysProvider>                               
    );
}

export default Providers;

