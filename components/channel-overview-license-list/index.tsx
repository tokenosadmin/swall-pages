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
    (<div className="w-full overflow-auto px-2">
    <table className="w-full">
        <thead className="w-full bg-zinc-200">
            <tr className="text-left text-base font-default text-violet-950">
                <th className="font-bold p-2">
                    Date
                </th>
                <th className="font-bold p-2">
                    + License
                </th>
                <th className="font-bold p-2">
                    - License
                </th>
                <th className="font-bold p-2">
                    Total
                </th>
            </tr>
        </thead>
        <tbody>
            {keys.map(k => (
                <tr key={k} className="text-left border-b border-zinc-200">
                    {/* {JSON.stringify(k)} */}
                    <ChannelOverViewLicenseItem licenseOverviewKey={k} />
                </tr>
            ))}
        </tbody>
    </table>
    </div>)
    : ((<div className='font-normal font-default text-zinc-500 text-center py-4'>
        no data available at the moment
    </div>))}
</div>
  );
};

export default ChannelOverviewLicenseList;
