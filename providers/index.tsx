import React from 'react'
import KeysProvider from './keys';
import RemoteDataProvider from './remote-data';
import RavenProviderWrapper from './raven-wrapper';
import RelaysProvider from './relays';
import AuthProvider from './auth';

const Providers = (props: { children: React.ReactNode }) => {
    return (
        <AuthProvider>
            <KeysProvider>
                <RelaysProvider>
                    <RemoteDataProvider>
                        <RavenProviderWrapper>
                            {props.children}
                        </RavenProviderWrapper>
                    </RemoteDataProvider>
                </RelaysProvider>
            </KeysProvider>  
        </AuthProvider>                             
    );
}

export default Providers;

