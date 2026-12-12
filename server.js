const express=require("express");
const path=require("path");
const app=express();
app.use(express.json({limit:"1mb"}));
app.use(express.static(__dirname));
app.post("/api/chat",async(req,res)=>{
  try{
    if(!process.env.OPENAI_API_KEY)return res.status(503).json({error:"OPENAI_API_KEY server par set nahi hai"});
    const message=String(req.body.message||"").slice(0,4000);
    if(!message.trim())return res.status(400).json({error:"Message khaali hai"});
    const response=await fetch("https://api.openai.com/v1/chat/completions",{
      method:"POST",
      headers:{"Authorization":"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},
      body:JSON.stringify({model:"gpt-4o-mini",messages:[
        {role:"system",content:"तुम LELI AI हो, एक दोस्ताना हिंदी सहायक। सरल हिंदी में जवाब दो, सम्मान से बात करो और हल्का-फुल्का मज़ाक कर सकते हो।"},
        {role:"user",content:message}
      ]})
    });
    const data=await response.json();
    if(!response.ok)return res.status(502).json({error:data.error?.message||"AI service error"});
    res.json({reply:data.choices?.[0]?.message?.content||"माफ़ कीजिए, जवाब नहीं मिला।"});
  }catch(e){res.status(500).json({error:"Server mein dikkat aayi"});}
});
const port=process.env.PORT||3000;
app.listen(port,()=>console.log("LELI AI running on "+port));