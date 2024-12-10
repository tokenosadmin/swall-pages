import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";

import { useRouter } from "next/router";
import ChannelOverViewLicenseItem from "components/channel-overview-license-item";
import Loading from "components/loading";

const ChannelOverviewLicenseList = ({myAddress}: {myAddress: string}) => {
  const [keys, setKeys] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const router = useRouter()

  // const fetchMoreData = () => {
  //   axios
  //     .post('/api/license/totalKV', { myAddress,  currentPage: page, pageSize: 20 })
  //     .then((res) => {
  //       //setItems(res.data)
  //       if (res.data.length === 0) {
  //         setHasMore(false);
  //       }  else {
  //           setKeys((prevItems) => [...prevItems, ...res.data.licneses]);
  //       }
  //     })
  //     .catch((err) => console.log(err));
  //     setLoading(false)
  //   setPage((prevPage) => prevPage + 1);
  // };



  useEffect(() => {
    const getData = async () => {
      axios
          .post('/api/license/totalKV', { myAddress })
          .then((res) => {
            //console.log('in license list ' + JSON.stringify(res.data))
            if (res.data.length === 0) {
              setHasMore(false);
            }  else {
              //console.log(res.data)
              setKeys(res.data);
            }
            setLoading(false)
          })
          .catch((err) => console.log(err));
    }
    getData();
  }, [myAddress]);

  if (loading) {
    return <Loading text="Loading license list..." />
  }


  return (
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
                  License+
              </th>
              <th className="font-bold px-2">
                  License-
              </th>
            </tr>
        </thead>
        <tbody>
            {keys.map(k => (
                <tr key={k} className="text-center">
                    {/* {JSON.stringify(k)} */}
                    <ChannelOverViewLicenseItem licenseOverviewKey={k} />
                </tr>
            ))}
        </tbody>
    </table>
    </div>)
    : (<div>
        no new members
    </div>)}
</div>
  );
};

export default ChannelOverviewLicenseList;
