import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useRouter } from "next/router";
import ChannelOverViewMemberItem from "components/channel-overview-member-item";

const ChannelOverviewMemberList = ({multisigAddress}: {multisigAddress: string}) => {
  const [keys, setKeys] = useState<any[]>([]);
  const [length, setLength] = useState(0)
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const router = useRouter()

  // const fetchMoreData = () => {
  //   axios
  //     .post('/api/member/totalKV', { multisigAddress: multisigAddress, currentPage: page, pageSize: 20 })
  //     .then((res) => {
  //       //setItems(res.data)
  //       if (res.data.length === 0) {
  //         setHasMore(false);
  //       }  else {
  //           setKeys((prevItems) => [...prevItems, ...res.data.channels]);
  //       }
  //     })
  //     .catch((err) => console.log(err));
  //     setLoading(false)
  //   setPage((prevPage) => prevPage + 1);
  // };



  useEffect(() => {
    const getData = async () => {
      axios
          .post('/api/member/totalKV', { multisigAddress: multisigAddress})
          .then((res) => {
            //console.log('member totalKV ' + JSON.stringify(res.data))
            if (res.data.length === 0) {
              setHasMore(false);
            }  else {
              //console.log('in member totalKV ' + JSON.stringify(res.data))
                setKeys(res.data);
            }
            setLoading(false)
          })
          .catch((err) => console.log(err));
    }
    getData();
  }, [multisigAddress]);

  if (loading) {
    return <div>Loading</div>
  }


  return (
    // <InfiniteScroll
    //     dataLength={channels.length}
    //     next={fetchMoreData}
    //     hasMore={hasMore}
    //     loader={loading && <div>Loading</div>}
    //     endMessage={
    //         <p style={{ textAlign: 'center' }}>
    //         <b>no more data</b>
    //         </p>}
    // >
    //     <div
    //         role="list"
    //         className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white shadow-sm rounded-xl"
    //     >
            
    //         {/* {channels && channels.length > 0 ? channels.map(c => (
    //             <ChannelListGrid channel={c}/>
    //         ))  */}
    //         {JSON.stringify(channels)}
    //         :
    //         <div className='font-normal font-default px-14 py-4 flex justify-center items-center'>
    //             There is no data available at the moment. Please check back later. 
    //         </div>
    //   </div>
    // </InfiniteScroll>
    <div>
        {keys && keys.length > 0 ? 
        (<div className="flex justify-center">
        <table className="">
            <thead className="">
                <tr className="text-center">
                    <th className="font-bold px-2">
                        Date
                    </th>
                    <th className="font-bold px-2">
                        Total
                    </th>
                    <th className="font-bold px-2">
                        Member+
                    </th>
                    <th className="font-bold px-2">
                        Member-
                    </th>
                </tr>
            </thead>
            <tbody>
                {keys.map(k => (
                    <tr key={k} className="text-center">
                        {/* {JSON.stringify(k)} */}
                        <ChannelOverViewMemberItem memberOverviewKey={k} />
                    </tr>
                ))}
            </tbody>
        </table>
        </div>)
        : (<div className='font-normal font-default text-zinc-500 text-center py-4'>
            no data available at the moment
        </div>)}
    </div>

  );
};

export default ChannelOverviewMemberList;
