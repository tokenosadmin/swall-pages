import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHANNEL_SUFFIX } from 'const';
import { sui } from 'lib/api/shinami';
import { withZkLoginUserRequired } from 'lib/zklogin/server/pages';
 


export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    let licenseTotal = 0
    let memberTotal = 0
    
    let licenseSUIPrice = request.body.licenseSUIPrice
    let licenseUSDPrice = request.body.licenseUSDPrice
    let join = request.body.join
    let exit = request.body.exit
    let buy = request.body.buy
    let sell = request.body.sell
    
    let todayValue: any = await kvclient.get(`${todayStr}:total`);
    let yesterdayValue: any = await kvclient.get(`${yesterdayStr}:total`);
    //console.log('in overviewKV today ' + JSON.stringify(todayValue))
    //console.log('in overviewKV yesterday ' + JSON.stringify(yesterdayValue))
    if (todayValue) {
        if (join) {
            memberTotal = todayValue.memberTotal + 1
            licenseTotal = todayValue.licenseTotal
        }
        if (exit) {
            if (todayValue.memberTotal > 0) {
                memberTotal = todayValue.memberTotal - 1
            }
            licenseTotal = todayValue.licenseTotal
        }
        if (buy) {
            licenseTotal = todayValue.licenseTotal + 1
            memberTotal = todayValue.memberTotal
        }
        if (sell) {
            if (todayValue.licenseTotal > 0) {
                licenseTotal = todayValue.licenseTotal - 1
            }
            memberTotal = todayValue.memberTotal
        }
    } else {
        if (yesterdayValue) {
            if (join) {
                memberTotal = yesterdayValue.memberTotal + 1
                licenseTotal = yesterdayValue.licenseTotal
            }
            if (exit) {
                if (yesterdayValue.memberTotal > 0) {
                    memberTotal = yesterdayValue.memberTotal - 1
                } 
                licenseTotal = yesterdayValue.licenseTotal
            }
            if (buy) {
                licenseTotal = yesterdayValue.licenseTotal + 1
                memberTotal = yesterdayValue.memberTotal
            }
            if (sell) {
                if (yesterdayValue.licenseTotal > 0) {
                    licenseTotal = yesterdayValue.licenseTotal - 1
                }
                memberTotal = yesterdayValue.memberTotal
            }
        }
    }

    await kvclient.set(`${todayStr}:total`, {licenseTotal,  memberTotal, licenseSUIPrice, licenseUSDPrice});
 
    return response.status(200).json({licenseTotal,  memberTotal, licenseSUIPrice, licenseUSDPrice});
}
