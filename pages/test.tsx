import { requestSuiFromFaucetV1 } from "@mysten/sui/faucet";
import { sui } from "lib/api/shinami";
import { useEffect, useState } from "react";
import { fetchPost, getProfileKV } from "client";
import { kv } from '@vercel/kv';
import { Router, useRouter } from "next/router";
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
import Loading from "components/loading";
//import moment from "moment";
import axios from "axios";
import moment from "moment-timezone";
import Link from "next/link";
import InfiniteScroll from "react-infinite-scroll-component";
import { Button } from "components/ui/button";
import ShortButton from "~/components/ui/short-primary-button";
import ShortSecondaryButton from "~/components/ui/short-secondary-button";
import LongPrimaryButton from "~/components/ui/long-primary-button";
import IconButton from "~/components/ui/icon-button";
import { LockClosedIcon } from "@heroicons/react/24/outline";
import { generatePrivateKey, getPublicKey, nip19 } from "nostr-tools";
import ImagePixelAnalyzer from "~/components/image-pixels";

export default function Test() {

    const [faucet, setFaucet] = useState<any>(null)
    const [balance, setBalance] = useState<any>(null)
    const [modalContent, setModalContent] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [raven] = useAtom(ravenAtom)
    const [profiles, setProfiles] = useState<any[]>([])
    const [result, setResult] = useState<string>('');
    const [licenseSUIPrice, setLicenseSUIPrice] = useState<string>('');
    const [licenseUSDPrice, setLicenseUSDPrice] = useState<string>('');
    const [profile, setProfile] = useState<any>(null)
    const router = useRouter();
    const [countdown, setCountdown] = useState({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0
    });
    const [cursor, setCursor] = useState<string>('0');
    const [hasMore, setHasMore] = useState<boolean>(true);
    const [dms, setDms] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
   // const NETWORK: NetworkName = 'testnet';
    const msAddress = '0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b'

    const getFaucet = async () => {
        const host = 'https://faucet.testnet.sui.io'
        const recipient = '0x0842d08d7ad533fd63a8b058eb0bb93daf762da81da5728222ce13800c82332e'
        //const res = await requestSuiFromFaucetV1({ host, recipient });
       // const balance = await sui.getBalance({ owner : '0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b'})
        
        let res = await fetchPost("/api/faucet", {recipient: recipient, host: host})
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

    const getKV = async () => {
        //let res = await kv.keys('*')
        let res = await fetchPost("/api/kvkeys", {matchkey: '0xe7501fd1eed001954a5397c43d79cc5ae826ba0c357d03afde2945fd5d93fed8:*:channel'})
        console.log('in test ' + res)
    }

    // router.beforePopState(({ url, as, options }) => {
    //     // I only want to allow these two routes!
    //     console.log('in test beforePopState ' + as)
    //     if (as !== '/' && as !== '/other') {
    //       // Have SSR render bad routes as a 404.
    //       window.location.href = as
    //       return false
    //     }
   
    //     return true
    //   })
    // useEffect(() => {
    //     function handlePopStateEvent(e: any) {
    //         console.log(e);
    //         console.log("Check if the function Working")
    //        // window.history.pushState(null, '', window.location.href);
    //         window.location.href = '/banner'
    //     }
    //     // window.history.pushState(null, '', '/home');

    //     // window.history.pushState(null, '', '/about');

    //     window.history.pushState(null, '', 'test1');

    //     window.history.pushState(null, '', 'test2');

    //     window.history.pushState(null, '', 'test3');

    //     window.history.pushState(null, '', '/authzk/login');
    //     window.history.pushState(null, '', '/test');

    
    //     console.log("Check if Effect Working")
    
    //     window.addEventListener("popstate", handlePopStateEvent);
    
    //     return () => window.removeEventListener("popstate", handlePopStateEvent);
    
    // }, []);

    // useEffect(() => {
    //     console.log('in test fetchAllProfiles')
    //     raven?.fetchAllProfiles().then(profiles => {
    //         setProfiles(profiles)
    //         //console.log('in test fetchAllProfiles ' + JSON.stringify(profiles))
    //     })
    // }, [raven])

    
    // useEffect(() => {
    //     console.log('in test useEffect ');

    //     const handlePopState = (event: any) => {
    //         const as = window.location.pathname;
    //         console.log('in test useEffect ' + as);
    //         if (as !== '/test2' && as !== '/test3') {
    //                 window.location.href = as;
    //                 return false;
    //             }
    //             return true;
    //     };

    //     // Add event listener for popstate
    //     window.addEventListener('popstate', handlePopState);

    //     // Cleanup function to remove the event listener
    //     return () => {
    //     window.removeEventListener('popstate', handlePopState);
    //     };
    // }, [router]);


    // useEffect(() => {
    //     router.beforePopState(({ as }) => {
    //         if (as !== router.asPath) {
    //             handleRouteChange({ toHref: getRoutingPath('HOME') }, Router.push);
    //             return false;
    //         }
    //         return true;
    //     });
        
    //     return () => {
    //         router.beforePopState(() => true);
    //     };
    // }, [router]);

    const handleJoin = async () => {
        let res = await fetchPost("/api/member/joinTotalKV", {join: true, exit: false, buy: false, sell: false, licenseSUIPrice: licenseSUIPrice, licenseUSDPrice: licenseUSDPrice})
        setResult(res)
    }

    const handleExit = async () => {
        let res = await fetchPost("/api/member/exitTotalKV", {join: false, exit: true, buy: false, sell: false, licenseSUIPrice: licenseSUIPrice, licenseUSDPrice: licenseUSDPrice})
        setResult(res)
    }

    const handleBuy = async () => {
        let res = await fetchPost("/api/license/buyTotalKV", {licenseSUIPrice: licenseSUIPrice, licenseUSDPrice: licenseUSDPrice})
        setResult(res)
    }

    const handleSell = async () => {
        let res = await fetchPost("/api/license/sellTotalKV", {licenseSUIPrice: licenseSUIPrice, licenseUSDPrice: licenseUSDPrice})
        setResult(res)
    }

    const fetchMoreData = async () => {
        console.log('in test fetchMoreData ' + cursor)
        if (cursor === '0') {
            return
        }
        let res = await fetchPost("/api/dm/getMyDMsKV", { cursor: cursor, count: 2 })
        console.log('in test fetchMoreData ' + JSON.stringify(res))
        setCursor(res[0])
        let newDms = []
        if (res[1] && res[1].length > 0) {
            for (let i = 0; i < res[1].length; i++) {
                let dm = res[1][i]
                let value = await fetchPost("/api/getValueByKey", { key: dm })
                newDms.push(value)
                //console.log('in test useEffect ' + dm)
            }
        }
        setDms((prevItems) => [...prevItems, ...newDms]);
          setLoading(false)
      };

    useEffect(() => {
        const getData = async () => {
            let res = await fetchPost("/api/dm/getMyDMsKV", {cursor: '0', count: 4})
            console.log('in test useEffect ' + JSON.stringify(res))
            if (res && res.length === 2) {
                console.log('in test useEffect ' + res[0])
                console.log('in test useEffect ' + res[1])
                setCursor(res[0])
                let newDms = []
                if (res[1] && res[1].length > 0) {
                    for (let i = 0; i < res[1].length; i++) {
                        let dm = res[1][i]
                        let value = await fetchPost("/api/getValueByKey", { key: dm })
                        newDms.push(value)
                        //console.log('in test useEffect ' + dm)
                    }
                }
                setDms((prevItems) => [...prevItems, ...newDms]);
            }
            setLoading(false)
        }
        getData()
    }, [])  

    const handleNostr = () => {
        console.log('in test handleNostr')
        const privateKey = generatePrivateKey();
        const publicKey = getPublicKey(privateKey);
        let nsec = nip19.nsecEncode(privateKey)
        console.log('in test handleNostr ' + nsec)
        let npub = nip19.npubEncode(publicKey)
        console.log('in test handleNostr ' + npub)
    }

    const handleInsertCoins = async () => {
        // const dataRes = await fetch(`${API_HOST}/api/coin/mutatedb`, {
        //     method: 'POST',
        //     headers: {
        //         'Content-Type': 'application/json',
        //     },
        //     body: JSON.stringify({
        //         digest: SWALL_COINS_TRANSACTION_DIGEST,
        //         type_name: poolData.event.type_name,
        //         creator: keypair.toSuiAddress(),    
        //         decimals: coinMetadata.decimals,            
        //         symbol: coinMetadata.symbol,              
        //         name: coinMetadata.name,                
        //         description: coinMetadata.description || '',         
        //         icon_url: coinMetadata.iconUrl || '',            
        //         treasury_cap_id: SUI_COIN_TREASURY_CAP_ID,  
        //         coin_metadata_id: coinMetadata.id,   
        //         coins_package_id: SWALL_COINS_PACKAGE_ID,     
        //         pool_id : poolData.event.id,             
        //         channel_oracle_id: SWALL_CHANNEL_ORACLE_ID,
        //         channel_oracle_cap_id: SWALL_CHANNEL_ORACLE_CAP_ID,
        //         channel_package_id: SWALL_CHANNEL_PACKAGE_ID,
        //         campaign_oracle_id: SWALL_CAMPAIGN_ORACLE_ID,
        //         campaign_oracle_cap_id: SWALL_CAMPAIGN_ORACLE_CAP_ID,
        //         campaign_package_id: SWALL_CAMPAIGN_PACKAGE_ID,
        //         usd_price_mist: initial_sui_usd_price_mist,      
        //         balance: poolData.event.balance_mist,             
        //         status : 'ACTIVE',              
        //         created_at: poolData.event.created_at,          
        //         updated_at: poolData.event.updated_at 
        //     })
        // });
        // const data = await dataRes.json();
    }

    // useEffect(() => {
    //     const getData = async () => {
    //         let res = await getProfileKV('0xe7501fd1eed001954a5397c43d79cc5ae826ba0c357d03afde2945fd5d93fed8')
    //         setProfile(res)
    //     }
    //     getData()
    // }, [])

    // useEffect(() => {
    //     const calculateCountdown = () => {
    //         const futureDate = moment('2024-12-15');
    //         const now = moment();
    //         setCountdown({
    //             days: futureDate.diff(now, 'days'),
    //             hours: futureDate.diff(now, 'hours') % 24,
    //             minutes: futureDate.diff(now, 'minutes') % 60,
    //             seconds: futureDate.diff(now, 'seconds') % 60
    //         });
    //     };

    //     // Initial calculation
    //     calculateCountdown();

    //     // Update every second
    //     const interval = setInterval(calculateCountdown, 1000);

    //     // Cleanup interval on component unmount
    //     return () => clearInterval(interval);
    // }, []);

    return <div>

        {/* <h1>Page with Disabled Back Button</h1>
        {profiles.length}
        {profiles.map(p => <div key={p.id}>{p.id} {JSON.stringify(p)}</div>)} */}
        {/* <button onClick={getFaucet}>Get Faucet</button> */}
        {/* <button onClick={getKV}>Get KV Keys</button> */}
        {/* {error && <div>{error}</div>} */}
        {/* {faucet && <div>{JSON.stringify(faucet)}</div>}
        {balance && <div>{JSON.stringify(balance)}</div>} */}
        {/* <div>License USD Price</div>
        <input type="text" value={licenseSUIPrice} onChange={e => setLicenseSUIPrice(e.target.value)} />
        <div>License SUI Price</div>
        <input type="text" value={licenseUSDPrice} onChange={e => setLicenseUSDPrice(e.target.value)} />
        <div className="flex flex-row gap-4">
            <button onClick={handleJoin}>Join</button>
            <button onClick={handleExit}>Exit</button>
            <button onClick={handleBuy}>Buy</button>
            <button onClick={handleSell}>Sell</button>
        </div>
        {result && <div>{JSON.stringify(result)}</div>} */}
        {/* <Loading text="Loading..." /> */}
        {profile && <div>{moment().format('YYYY-MM-DD')}</div>}
        {profile && <div>{moment(profile.created_at).format('YYYY-MM-DD')}</div>}
        {profile && <div>{moment(profile.created_at).format('YYYY-MM-DD') === moment().format('YYYY-MM-DD') ? 'true' : 'false'}</div>}
        {profile && <div>{moment(profile.created_at).startOf('hour').fromNow()}</div>}
        {profile && <div>{moment(profile.created_at).format('YYYY-MM-DD HH:mm:ss')}</div>}
        {profile && <div>{JSON.stringify(profile)}</div>}
        <div className="mt-4">
            <h3>Live Countdown to Dec 15, 2024:</h3>
            <div>{countdown.days} days, {countdown.hours} hours, {countdown.minutes} minutes, {countdown.seconds} seconds</div>
        </div>
        <button onClick={() => {
            router.push('/navigation')
        }}>Navigation</button>
        <Link href="/navigation" className="mt-4">NavigationLink</Link>
        {dms && dms.length > 0 ? dms.map(dm => (
            <div>{dm}</div>
        )) :<div className="text-center text-purpple mt-2">No dms yet....</div>}
        {cursor !== '0' && <button onClick={fetchMoreData}>Fetch More</button>}

        <div>
        <ShortButton onClick={() => {}}>
            <div className="text-center text-white">Click me</div>
        </ShortButton>
        </div>
        <div>
            <ShortSecondaryButton onClick={() => {}}>
                <div className="text-violet-950 text-base font-bold font-default">
                    Cancel
                </div>
            </ShortSecondaryButton>
        </div>
        <div>
            <LongPrimaryButton onClick={() => {}}>
                <div className="text-white text-base font-bold font-default">
                    Continue with Google
                </div>
            </LongPrimaryButton>
        </div>

        <div>
            <IconButton onClick={handleNostr}>
                <LockClosedIcon className="w-5 h-5 text-white"/>
            </IconButton>
        </div>
        <ImagePixelAnalyzer/>
        {/* <div className="mt-4">
            <h3>Timezone Information:</h3>
            <div>Local Timezone: {moment.tz.guess()}</div>
            <div>Current Time (Local): {moment().format('YYYY-MM-DD HH:mm:ss Z')}</div>
            <div>Current Time (UTC): {moment().utc().format('YYYY-MM-DD HH:mm:ss')} UTC</div>
            <div>Current Offset: {moment().format('Z')} hours</div> */}
            
            {/* Show profile creation time in different formats */}
        {/* </div>  */}
        <div className="text-sm-normal text-sky">
            text sm normal
        </div>
        <div onClick={handleInsertCoins}>
            test insert coins
        </div>
    </div>
}   