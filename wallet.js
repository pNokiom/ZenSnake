/*
  wallet.js - multi-wallet support (EIP-1193 injected providers)
  Requires: ethers.umd.min.js loaded before this script.
*/
let provider = null;
let signer = null;
const connectBtn = document.getElementById('connectBtn');
const walletAddress = document.getElementById('walletAddress');
const startBtn = document.getElementById('startBtn');
const ZENCHAIN_CHAIN_ID = 8408; // decimal

function safeLog(){ try{ console.log.apply(console, arguments) }catch(e){} }

if(connectBtn){
  connectBtn.addEventListener('click', async ()=>{
    try{
      if(connectBtn.innerText === 'Connect Wallet') await connectWallet();
      else disconnectWallet();
    }catch(e){ console.error('connectBtn click error',e) }
  });
}

async function connectWallet(){
  try{
    if(typeof window.ethereum === 'undefined'){
      alert('No injected EVM wallet found. Install MetaMask or another wallet extension.');
      return;
    }
    provider = new ethers.providers.Web3Provider(window.ethereum, 'any');
    await provider.send('eth_requestAccounts', []);
    signer = provider.getSigner();
    const address = await signer.getAddress();
    const network = await provider.getNetwork();
    safeLog('Connected', address, network);
    if(network.chainId !== ZENCHAIN_CHAIN_ID){
      alert('Please switch your wallet to ZenChain Testnet (Chain ID: 8408)');
      disconnectWallet();
      return;
    }
    walletAddress.innerText = address;
    connectBtn.innerText = 'Disconnect';

    if(window.ethereum && window.ethereum.on){
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    }
  }catch(err){
    console.error('connectWallet error', err);
    alert('Connection failed: '+ (err && err.message ? err.message : err));
  }
}

function handleAccountsChanged(accounts){
  try{
    if(!accounts || accounts.length===0) disconnectWallet();
    else walletAddress.innerText = accounts[0];
  }catch(e){}
}

async function handleChainChanged(chainId){
  try{
    const parsed = parseInt(chainId,16);
    safeLog('chainChanged', parsed);
    if(parsed !== ZENCHAIN_CHAIN_ID){ alert('Please switch to ZenChain Testnet (Chain ID: 8408)'); disconnectWallet(); }
    else {
      if(provider) signer = provider.getSigner();
    }
  }catch(e){}
}

function disconnectWallet(){
  try{
    if(window.ethereum && window.ethereum.removeListener){
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    }
  }catch(e){}
  provider = null;
  signer = null;
  walletAddress.innerText = '';
  connectBtn.innerText = 'Connect Wallet';
}

// send small native token tx (ZTC) to start game
async function sendStartTransaction(amountZTC = 0.01){
  if(!signer){
    alert('Please connect your wallet first.');
    return false;
  }
  try{
    const tx = {
      to: '0x0000000000000000000000000000000000000000',
      value: ethers.utils.parseUnits(amountZTC.toString(), 18)
    };
    const txResponse = await signer.sendTransaction(tx);
    safeLog('txResponse', txResponse);
    await txResponse.wait(1); // wait for 1 confirmation
    alert('Transaction confirmed. Hash: ' + txResponse.hash);
    return true;
  }catch(err){
    console.error('sendStartTransaction error', err);
    alert('Transaction failed: ' + (err && err.message ? err.message : err));
    return false;
  }
}

// expose helper for snake.js
window.ZenWallet = {
  getProvider: ()=>provider,
  getSigner: ()=>signer,
  sendStartTransaction
};
