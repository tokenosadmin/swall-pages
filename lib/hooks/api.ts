import {
  ApiError,
  WithKeyPair,
  apiTxExecMutationFn,
} from "lib/zklogin/client";
import {
  UseMutationResult,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { mask } from "superstruct";
import {
  AddRequest,
  AddResponse,
  CommonResponse,
  ChannelRequest,
  RecentTxsResponse,
  ChannelResponse,
  LicenseResponse,
  BuyLicenseRequest,
  SellLicenseRequest,
  WithdrawRequest,
  CampaignResponse,
  CampaignRequest,
  CampaignReferRequest,
  CampaignReferResponse,
  CampaignClaimRequest,
  CampaignClaimResponse,
} from "../shared/interfaces";
import { CAMPAIGN_MUTATE_API_ROUTE, CAMPAIGN_MUTATE_CLAIM_API_ROUTE, CAMPAIGN_REFERRAL_MUTATE_API_ROUTE, 
  CHANNEL_MUTATE_API_ROUTE, LICENSE_BUY_API_ROUTE, LICENSE_SELL_API_ROUTE } from "const";

export function useCampaignClaimMutation(onErrorCallback?: (error: string) => void): UseMutationResult<
  CampaignClaimResponse,
  ApiError,
  CampaignClaimRequest & WithKeyPair
> {
  return useMutation({
    mutationFn: apiTxExecMutationFn({
      baseUri: () => `${CAMPAIGN_MUTATE_CLAIM_API_ROUTE}`,
      body: ({ keyPair, ...req }) => req,
      resultSchema: CampaignClaimResponse,
    }),
    onSuccess: ({txDigest}) => {
      console.log('success ' + txDigest)
    },
    onError: (error) => {
      onErrorCallback && onErrorCallback(error.message)
      console.log('error ' + error)
    }
  });
}


export function useCampaignReferMutation(onErrorCallback?: (error: string) => void): UseMutationResult<
  CampaignReferResponse,
  ApiError,
  CampaignReferRequest & WithKeyPair
> {
  return useMutation({
    mutationFn: apiTxExecMutationFn({
      baseUri: () => `${CAMPAIGN_REFERRAL_MUTATE_API_ROUTE}`,
      body: ({ keyPair, ...req }) => req,
      resultSchema: CampaignReferResponse,
    }),
    onSuccess: ({txDigest}) => {
      console.log('success ' + txDigest)
    },
    onError: (error) => {
      onErrorCallback && onErrorCallback(error.message)
      console.log('error ' + error)
    }
  });
}

export function useCampaignMutation(onErrorCallback?: (error: string) => void): UseMutationResult<
  CampaignResponse,
  ApiError,
  CampaignRequest & WithKeyPair
> {
  return useMutation({
    mutationFn: apiTxExecMutationFn({
      baseUri: () => `${CAMPAIGN_MUTATE_API_ROUTE}`,
      body: ({ keyPair, ...req }) => req,
      resultSchema: CampaignResponse,
    }),
    onSuccess: ({txDigest}) => {
      console.log('success ' + txDigest)
    },
    onError: (error) => {
      onErrorCallback && onErrorCallback(error.message)
      console.log('error ' + error)
    }
  });
}

export function useChannelMutation(onErrorCallback?: (error: string) => void): UseMutationResult<
  ChannelResponse,
  ApiError,
  ChannelRequest & WithKeyPair
> {
  return useMutation({
    mutationFn: apiTxExecMutationFn({
      baseUri: () => `${CHANNEL_MUTATE_API_ROUTE}`,
      body: ({ keyPair, ...req }) => req,
      resultSchema: ChannelResponse,
    }),
    onSuccess: ({txDigest}) => {
      console.log('success ' + txDigest)
    },
    onError: (error) => {
      onErrorCallback && onErrorCallback(error.message)
      console.log('error ' + error)
    }
  });
}

export function useLicenseBuyMutation(onErrorCallback?: (error: string) => void): UseMutationResult<
  LicenseResponse,
  ApiError,
  BuyLicenseRequest & WithKeyPair
> {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: apiTxExecMutationFn({
      baseUri: () => `${LICENSE_BUY_API_ROUTE}`,
      body: ({ keyPair, ...req }) => req,
      resultSchema: LicenseResponse,
    }),
    onSuccess: ({txDigest}) => {
      console.log('success ' + txDigest)
    },
    onError: (error) => {
      onErrorCallback && onErrorCallback(error.message)
      console.log('error ' + error)
    }
  });
}

export function useLicenseSellMutation(onErrorCallback?: (error: string) => void): UseMutationResult<
  LicenseResponse,
  ApiError,
  SellLicenseRequest & WithKeyPair
> {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: apiTxExecMutationFn({
      baseUri: () => `${LICENSE_SELL_API_ROUTE}`,
      body: ({ keyPair, ...req }) => req,
      resultSchema: LicenseResponse,
    }),
    onSuccess: ({txDigest}) => {
      console.log('success ' + txDigest)
    },
    onError: (error) => {
      onErrorCallback && onErrorCallback(error.message)
      console.log('error ' + error)
    }
  });
}
/**
 * An example mutation to execute a Sui transaction.
 *
 * The mutation presents itself as a simple request / response. Under the hood, it's done in 3 steps:
 * - Call /api/add/tx to construct a sponsored transaction block.
 * - Sign the transaction block with the local ephemeral key pair.
 * - Call /api/add/exec to assemble the zkLogin signature and execute the signed transaction block.
 */
export function useAddMutation(): UseMutationResult<
  AddResponse,
  ApiError,
  AddRequest & WithKeyPair
> {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: apiTxExecMutationFn({
      baseUri: () => "/api/add",
      body: ({ keyPair, ...req }) => req,
      resultSchema: AddResponse,
    }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["api", "recent_txs"] });
    },
  });
}

export function useWithdrawMutation(): UseMutationResult<
  CommonResponse,
  ApiError,
  WithdrawRequest & WithKeyPair
> {
  return useMutation({
    mutationFn: apiTxExecMutationFn({
      baseUri: () => "/api/withdraw",
      body: ({ keyPair, ...req }) => req,
      resultSchema: CommonResponse,
    }),
    onSuccess: ({txDigest}) => {
      console.log('success ' + txDigest)
    },
    onError: (error) => {
      console.log('error ' + error)
    }
  });
}

/**
 * An example query to fetch recent transactions from the user's wallet address.
 */
export function useRecentTxsQuery() {
  return useQuery({
    queryKey: ["api", "recent_txs"],
    queryFn: async () => {
      const resp = await fetch("/api/recent_txs");
      if (resp.status !== 200)
        throw new Error(`Failed to fetch recent txs. ${resp.status}`);
      return mask(await resp.json(), RecentTxsResponse);
    },
  });
}
