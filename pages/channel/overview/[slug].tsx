import { getNostrKV } from "client/nostr";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import Carousel from 'react-multi-carousel';
import "react-multi-carousel/lib/styles.css";
import { ArrowLeftIcon, MagnifyingGlassIcon, PlusCircleIcon, BookmarkIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import ChannelCarouselGrid from 'components/channel-carousel-grid';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import BottomNav from 'components/nav/BottomNav';
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import axios from "axios";
import { fetchPost } from "client";

const responsive = {
    mobile: {
        breakpoint: { max: 464, min: 0 },
        items: 1,
        partialVisibilityGutter: 100
    },
    desktop: {
        breakpoint: { max: 3000, min: 1024 },
        items: 3
    },
}

const data = [
    {
      name: '1 Aug',
      price: '1000',
    },
    {
      name: '2 Aug',
      price: 3000,
    },
    {
      name: '3 Aug',
      price: 2000,
    },
    {
      name: '4 Aug',
      price: 2780,
    },
    {
      name: '5 Aug',
      price: 1890,
    },
    {
      name: '6 Aug',
      price: 2390,
    },
    {
      name: '7 Aug',
      price: 3490,
    },
];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            // <div className="custom-tooltip">
                <p className="text-purpple border-2 border-purpple px-2 py-1 rounded-2xl">{`${label} : ${payload[0].value}`}</p>
               // <p className="intro">{getIntroOfPage(label)}</p>
               // <p className="desc">Anything you want can be displayed here.</p>
            //</div>
        );
    }
  
    return null;
}

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    // let id = ''
    // if ( context.query.id ) {
    //   id = context.query.id as string
    //   console.log('in redirect redirectTo ' + id)
    // }
    
    let multisigAddress = slug
    let nostr = await getNostrKV(slug)
    // if (!nostr) {
    //     return { props: { multisigAddress, nostr: null } };
    // }
    console.log('in overview ' + JSON.stringify(nostr))
    return { props: { multisigAddress, nostr: nostr.nostr } };
}

export default withZkLoginSessionRequired( ({ session, multisigAddress, nostr} : {session: any, multisigAddress: string, nostr: any}) => {
    const {localSession, user} = session
    const [items, setItems] = useState([])
    const [members, setMembers] = useState([])
    const [licenses, setLicenses] = useState([])
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getData = async () => {
          //console.log('in my transaction ' + currentPage)
          //await fetchPost('/api/channel/mychannels', { pubkey: nostr.pub,  currentPage: 1, pageSize: 5 })
            axios
              .post('/api/channel/mychannels', { multisigAddress: multisigAddress,  currentPage: 1, pageSize: 5 })
              .then((res: any) =>{
                //console.log(res.data.channels)
                setItems(res.data.channels)
              })
              .catch((err: any) => console.log(err))
            // axios
            //   .post('/api/member/numbersbyday', { pubkey: keys!.pub})
            //   .then((res) =>{
                
            //     setMembers(res.data.members)
            //   })
            //   .catch((err) => console.log(err))
            // axios
            //   .post('/api/licens/numbersbyday', { pubkey: keys!.pub,  currentPage: 1, pageSize: 5 })
            //   .then((res) =>{
            //     setItems(res.data.channels)
            //   })
            //   .catch((err) => console.log(err))
        }
        getData();
        setLoading(false)
      }, [nostr.pubkey]);

    const router = useRouter()
    return (
        <div>
            <div className="bg-purpple w-screen h-auto">
                <div className="flex justify-between items-center px-2 py-2">
                    <div className="text-white text-sm font-bold font-default leading-snug">
                        {/* <ArrowLeftIcon className="w-6 h-6"/> */}
                    </div>
                    <div className="text-white text-lg font-bold font-default leading-snug">My Channels</div>
                    <div className="flex gap-x-2">
                        <MagnifyingGlassIcon className="w-6 h-6 text-white"/>
                        <PlusCircleIcon onClick={() => router.push(`/channel/create/${multisigAddress}`)} className="w-6 h-6 text-white"/>  
                    </div>
                </div>
                <div className="px-2 w-screen">
                    <button onClick={() => router.push('/channel/explore')} className="bg-sky py-2 w-full rounded-xl my-4 text-white text-base font-bold font-default">Explore Channels</button>
                </div>
                <div onClick={() => router.push('/channel/mychannels')} className="flex justify-end items-center gap-x-1 px-4">
                    <div className="text-sky text-base font-default">View All</div>
                    <div className="text-sky w-4 h-4"><ChevronRightIcon/></div>
                </div>
                <div className='pb-8 relative px-2 w-screen mt-4 h-80'>
                    {items && items.length > 0? <Carousel responsive={responsive} renderDotsOutside={true} 
                        showDots={true} swipeable
                        itemClass="">
                        {items && items.length > 0 && items.map((i: any) => (
                            <ChannelCarouselGrid key={i.id} nostr={nostr} multisigAddress={multisigAddress} channel={i}/>
                        ))}
                    </Carousel>
                    : 
                    <>
                        <div className='text-center text-white text-base font-bold font-default'>No channels yet...</div>
                        <div className='text-white text-base font-normal font-default px-8 text-center'>Create a channel to share memes and chat with the community.</div>
                        <div className='flex justify-center px-4 mt-4'>
                            <button className='bg-sky w-full rounded-xl py-4'>
                                <span className='text-white font-bold'>Add a Channel</span>
                            </button>
                        </div>
                    </>}
                </div>
            </div>
            <div className='text-purpple text-sm font-bold font-default px-2 mt-2'>Members (Last 30 Days with change)</div>
            <div className="flex justify-center">
                {members && members.length > 0? <LineChart
                    width={400}
                    height={250}
                    data={data}
                    margin={{
                        top: 20,
                        right: 0,
                        left: 10,
                        bottom: 0,
                    }}
                    >
                    {/* <CartesianGrid strokeDasharray="3 3" /> */}
                    <XAxis dataKey="name" stroke="#351c75"/>
                    <YAxis stroke="#351c75" orientation="right"/>
                    <Tooltip content={<CustomTooltip />}/>
                    <Legend />
                    {/* <Line type="monotone" dataKey="pv" stroke="#8884d8" activeDot={{ r: 8 }} /> */}
                    <Line type="monotone" dataKey="price" stroke="#E5E900" />
                </LineChart>
                : 
                <div className='font-normal font-default px-10 h-32 flex justify-center items-center'>There is no data available at the moment. Please check back later. </div>}
            
            </div>

            <div className='text-purpple text-sm font-bold font-default px-2'>Licenses (Last 30 Days with change)</div>
            <div className="flex justify-center mb-20">
                {licenses && licenses.length > 0 ? <LineChart
                    width={400}
                    height={250}
                    data={data}
                    margin={{
                        top: 20,
                        right: 0,
                        left: 10,
                        bottom: 0,
                    }}
                    >
                    {/* <CartesianGrid strokeDasharray="3 3" /> */}
                    <XAxis dataKey="name" stroke="#351c75"/>
                    <YAxis stroke="#351c75" orientation="right"/>
                    <Tooltip content={<CustomTooltip />}/>
                    <Legend />
                    {/* <Line type="monotone" dataKey="pv" stroke="#8884d8" activeDot={{ r: 8 }} /> */}
                    <Line type="monotone" dataKey="price" stroke="#351c75" />
                </LineChart>
                :
                <div className='font-normal font-default px-10 h-32 flex justify-center items-center'>There is no data available at the moment. Please ack later. </div>}
                
            </div>
            <BottomNav index={0} user={null}/>
        </div>
    )
})