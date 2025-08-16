import { Keypair, PublicKey, SystemProgram, Transaction, TransactionInstruction } from "@solana/web3.js";
import {describe,expect,test,beforeAll} from "bun:test"
import { LiteSVM } from "litesvm"


describe("create pda from client",()=>{

    let liteSVM: LiteSVM;
    let pda:PublicKey;
    let bump:number;
    let programId : PublicKey;
    let payer: Keypair;


    beforeAll(()=>{
        liteSVM=new LiteSVM();
        programId= PublicKey.unique();
        payer= Keypair.generate();
        liteSVM.addProgramFromFile(programId,"./contract.so");
        liteSVM.airdrop(payer.publicKey,BigInt(3000000000));
        [pda,bump]= PublicKey.findProgramAddressSync([payer.publicKey.toBuffer(),Buffer.from("user")],programId);

        let ix= new TransactionInstruction({
            keys:[
                {pubkey: pda, isSigner: false, isWritable: true},
                {pubkey:payer.publicKey,isSigner:true, isWritable: true},
                {pubkey: SystemProgram.programId, isSigner:false, isWritable:false}
            ],
            programId,
            data: Buffer.from("")
        })
        const tx= new Transaction().add(ix);
        tx.feePayer=payer.publicKey;
        tx.recentBlockhash= liteSVM.latestBlockhash();
        tx.sign(payer);
        let res=liteSVM.sendTransaction(tx);
        // console.log(res.toString());
    })

    test("pda created",()=>{
        const balance= liteSVM.getBalance(pda);
        expect(Number(balance)).toBeGreaterThan(0);
        expect(Number(balance)).toBe(1000000000);
    })


})