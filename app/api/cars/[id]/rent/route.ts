import {NextResponse} from "next/server";
import {isValidObjectId} from "mongoose";
import {connectMongoose} from "@/lib/db";
import {VehicleModel} from "@/models/Vehicle";
import {VendorProfileModel} from "@/models/VendorProfile";
import {calculateRentalPrice} from "@/lib/pricing";
import {money} from "@/lib/utils";
import {buildRentalInquiryWhatsAppUrl} from "@/lib/whatsapp";

export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  if(!isValidObjectId(id))return NextResponse.json({error:"Not found"},{status:404});
  await connectMongoose();
  const car=await VehicleModel.findOne({_id:id,status:"ACTIVE","rental.enabled":true,"rental.pricePerDay":{$gt:0}}).lean();
  if(!car||!car.rental?.pricePerDay||car.rental.pricePerDay<=0)return NextResponse.json({error:"Rental unavailable"},{status:404});

  // Keep the vendor approval gate, but never read or expose the vendor's phone number.
  const approvedVendor=await VendorProfileModel.exists({_id:car.vendorId,status:"APPROVED"});
  if(!approvedVendor)return NextResponse.json({error:"Rental unavailable"},{status:409});

  const rental=calculateRentalPrice(car.rental.pricePerDay);
  const listingUrl=new URL("/cars/"+encodeURIComponent(car.slug),process.env.NEXT_PUBLIC_APP_URL||"https://carxsailor.com").toString();
  const url=buildRentalInquiryWhatsAppUrl({
    vehicle:{year:car.year,make:car.make,model:car.model,price:money(rental.price)},
    listingUrl,
  });
  return NextResponse.redirect(url);
}
