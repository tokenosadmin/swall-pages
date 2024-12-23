module swall_channel::channel_price {
    //use swall::channel;

    const SUI_MIST: u64 = 1000000000;

    public(package) fun getChannelPrice (no_of_licenses: u64, cofficient: u64): u64 {
        let price = no_of_licenses * no_of_licenses * SUI_MIST / (cofficient);
        // pool.price = price;
        (price)
    }
}