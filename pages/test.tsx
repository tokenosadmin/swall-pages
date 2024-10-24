import { requestSuiFromFaucetV1 } from "@mysten/sui/faucet";
import { sui } from "lib/api/shinami";
import { useState } from "react";
import { NetworkName, requestSuiFromFaucet } from '@polymedia/suits';
import { fetchPost } from "client";

export default function Test() {

    const [faucet, setFaucet] = useState<any>(null)
    const [balance, setBalance] = useState<any>(null)
    const [modalContent, setModalContent] = useState<string>('');
    const [error, setError] = useState<string>('');

    const NETWORK: NetworkName = 'testnet';
    const msAddress = '0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b'

    const getFaucet = async () => {
        const host = 'https://faucet.testnet.sui.io'
        const recipient = '0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b'
        //const res = await requestSuiFromFaucetV1({ host, recipient });
       //const balance = await sui.getBalance({ owner : '0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b'})
        
        let res = await fetchPost("/api/faucet", {})
        console.log('in test ' + JSON.stringify(res))
        if (res.error) {
            setError(res.error)
        } else {
            let {balance, response} = res
            setBalance(balance)
            setFaucet(response)
            console.log('in test ' + JSON.stringify(balance) + ' ' + JSON.stringify(response))
        }
    }


    return <div>
        <button onClick={getFaucet}>Get Faucet</button>
        {/* <button className='btn-faucet' onClick={() => {
                requestSuiFromFaucet(NETWORK, msAddress);
                setModalContent('💰 Requesting SUI from faucet. This will take a few seconds...');
                setTimeout(() => { setModalContent('') }, 3000);
            }}>
                Use faucet
        </button> */}
        {error && <div>{error}</div>}
        {faucet && <div>{JSON.stringify(faucet)}</div>}
        {balance && <div>{JSON.stringify(balance)}</div>}
    </div>
}   