import { SectionHeading } from "@/components/ui/SectionHeading";

export default function TermsPage() {
  const terms = [
    {
      title: "1. Reservation & Booking Confirmation",
      content: (
        <ul className="list-disc pl-6 space-y-1">
          <li>All reservations are subject to room availability and confirmation by the hotel.</li>
          <li>A reservation shall be considered confirmed upon receipt of the required advance payment or as otherwise specified by the hotel.</li>
          <li>The hotel reserves the right to release a reservation if the required payment is not received within the specified time.</li>
        </ul>
      )
    },
    {
      title: "2. Payment Terms",
      content: (
        <div className="space-y-2">
          <p>For reservations requiring advance payment, the following payment schedule may apply:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>25% Advance at Booking Confirmation:</strong> 25% of the estimated total booking value shall be payable at the time of booking confirmation.</li>
            <li><strong>50% Advance – 20 Days Before Arrival:</strong> A further 50% of the estimated total booking value shall be payable 20 days prior to the scheduled check-in date.</li>
            <li><strong>25% Advance – 7 Days Before Arrival:</strong> The remaining 25% of the estimated total booking value shall be payable 7 days prior to the scheduled check-in date.</li>
          </ul>
          <p>Accordingly, 100% of the estimated room booking value shall be payable before the scheduled check-in date for bookings to which this payment schedule applies.</p>
          <p>For shorter or last-minute reservations, the hotel may require full payment at the time of booking or before check-in.</p>
        </div>
      )
    },
    {
      title: "3. Additional Charges & Final Settlement",
      content: (
        <div className="space-y-2">
          <p>Any charges incurred in addition to the confirmed room booking, including but not limited to: Food and beverages, Laundry, Additional nights, Extra-person charges, Additional services, Any other incidental expenses shall be charged separately.</p>
          <p>All outstanding additional charges shall be settled immediately at or before check-out.</p>
        </div>
      )
    },
    {
      title: "4. Cancellation & Retention Policy",
      content: (
        <div className="space-y-2">
          <p>Cancellation of a confirmed reservation shall be subject to the applicable cancellation terms communicated at the time of booking.</p>
          <p>For bookings to which the advance-payment schedule above applies, if the reservation is cancelled after confirmation, the guest, organization, company, or individual responsible for the booking may be liable for 100% retention of the room revenue committed at the time of booking confirmation, subject to the specific booking terms and applicable law.</p>
          <p>Any non-refundable charges, special arrangements, or expenses incurred by the hotel specifically for the reservation may also be retained or charged as applicable.</p>
          <p>For reservations made through online travel agencies or other booking platforms, the cancellation and refund conditions applicable to that booking channel shall also apply.</p>
        </div>
      )
    },
    {
      title: "5. No-Show",
      content: (
        <div className="space-y-2">
          <p>If a guest fails to arrive on the scheduled check-in date without prior cancellation or communication, the reservation may be treated as a no-show.</p>
          <p>The hotel reserves the right to apply the applicable no-show or retention charges specified in the booking confirmation.</p>
        </div>
      )
    },
    {
      title: "6. Amendment or Change of Confirmed Dates",
      content: (
        <div className="space-y-2">
          <p>Any request to change or amend a confirmed check-in date, check-out date, or duration of stay shall be subject to room availability and approval by the hotel.</p>
          <p>A change in the confirmed dates may result in revised room rates or additional charges.</p>
          <p>Where an amendment materially changes the original reservation, the hotel reserves the right to treat the amendment as a cancellation of the original reservation and apply the applicable cancellation or retention charges.</p>
        </div>
      )
    },
    {
      title: "7. Check-in & Check-out",
      content: (
        <ul className="list-disc pl-6 space-y-1">
          <li>Standard check-in and check-out times shall be as specified by the hotel at the time of booking.</li>
          <li>Early check-in and late check-out are subject to availability and may attract additional charges.</li>
          <li>Guests must provide valid government-issued identification documents at check-in as required by applicable regulations and hotel policy.</li>
          <li>The hotel reserves the right to refuse check-in where the required identification or payment conditions are not fulfilled.</li>
        </ul>
      )
    },
    {
      title: "8. Additional Guests",
      content: (
        <ul className="list-disc pl-6 space-y-1">
          <li>Occupancy of each room shall be limited to the maximum number of guests permitted for that room type.</li>
          <li>Any additional guest must be declared to the hotel and may be subject to applicable charges.</li>
          <li>Additional guests may be required to provide valid identification documents.</li>
        </ul>
      )
    },
    {
      title: "9. Visitors",
      content: (
        <div className="space-y-2">
          <p>Visitors are permitted subject to hotel policy and applicable occupancy and safety requirements.</p>
          <p>The registered guest shall be responsible for the conduct of any visitor invited to the hotel or guest room.</p>
          <p>The hotel may require visitors to register at reception and provide valid identification where applicable.</p>
        </div>
      )
    },
    {
      title: "10. Room Changes",
      content: (
        <div className="space-y-2">
          <p>Requests for room changes shall be considered subject to availability.</p>
          <p>The hotel reserves the right to relocate a guest to another room of similar standard where reasonably necessary due to maintenance, operational requirements, safety concerns, or other unforeseen circumstances.</p>
        </div>
      )
    },
    {
      title: "11. Damage to Hotel Property",
      content: (
        <div className="space-y-2">
          <p>Guests shall be responsible for any loss, damage, breakage, or excessive soiling of hotel property caused by the guest or persons staying in or visiting the guest&apos;s room.</p>
          <p>The hotel reserves the right to recover reasonable repair, replacement, cleaning, or restoration costs from the guest.</p>
        </div>
      )
    },
    {
      title: "12. Personal Belongings & Valuables",
      content: (
        <div className="space-y-2">
          <p>Guests are responsible for their personal belongings and valuables during their stay.</p>
          <p>Guests are advised to use designated hotel safety facilities, where available, and avoid leaving valuable items unattended.</p>
          <p>The hotel shall not be responsible for loss or damage to personal belongings except to the extent required under applicable law.</p>
        </div>
      )
    },
    {
      title: "13. Smoking Policy",
      content: (
        <div className="space-y-2">
          <p>Smoking is permitted only in designated areas, where provided.</p>
          <p>Smoking inside non-smoking rooms or prohibited areas may result in applicable cleaning, restoration, or other charges.</p>
        </div>
      )
    },
    {
      title: "14. Food & Beverages",
      content: (
        <ul className="list-disc pl-6 space-y-1">
          <li>Guests may use the hotel&apos;s available food and beverage services.</li>
          <li>Outside food and beverages may be subject to hotel policy.</li>
          <li>Any food and beverage charges incurred during the stay shall be settled before or at check-out.</li>
        </ul>
      )
    },
    {
      title: "15. Noise & Guest Conduct",
      content: (
        <div className="space-y-2">
          <p>Guests are requested to maintain reasonable noise levels and respect the comfort, privacy, and peaceful stay of other guests.</p>
          <p>Loud music, parties, disruptive behaviour, harassment, violence, or any activity that causes significant disturbance to other guests or hotel operations is not permitted.</p>
        </div>
      )
    },
    {
      title: "16. Prohibited Activities & Items",
      content: (
        <div className="space-y-2">
          <p>Unlawful activities and the possession or use of prohibited or dangerous items on hotel premises are not permitted.</p>
          <p>Guests must comply with all applicable laws and hotel safety and security requirements.</p>
        </div>
      )
    },
    {
      title: "17. Children & Extra Beds",
      content: (
        <div className="space-y-2">
          <p>Children are welcome subject to the hotel&apos;s room occupancy policies.</p>
          <p>Extra beds, additional bedding, or other facilities are subject to availability and may incur additional charges.</p>
          <p>Guests are responsible for the supervision and safety of children during their stay.</p>
        </div>
      )
    },
    {
      title: "18. Pets",
      content: <p>Pets are not permitted on the hotel premises.</p>
    },
    {
      title: "19. Parking",
      content: (
        <div className="space-y-2">
          <p>Parking facilities are subject to availability.</p>
          <p>Guests are responsible for their vehicles and personal belongings kept inside vehicles. The hotel shall not be responsible for loss or damage except where required by applicable law.</p>
        </div>
      )
    },
    {
      title: "20. Internet & Hotel Facilities",
      content: (
        <div className="space-y-2">
          <p>Wi-Fi and other hotel facilities are provided subject to availability.</p>
          <p>The hotel shall not be responsible for temporary interruption caused by technical issues, maintenance, service-provider problems, or circumstances beyond the hotel&apos;s reasonable control.</p>
        </div>
      )
    },
    {
      title: "21. Safety & Security",
      content: (
        <div className="space-y-2">
          <p>Guests are required to comply with all hotel safety and emergency procedures.</p>
          <p>Emergency exits, stairways, fire safety equipment, and designated safety areas must remain unobstructed at all times.</p>
          <p>Guests must not interfere with fire alarms, safety equipment, security systems, or other hotel safety facilities.</p>
        </div>
      )
    },
    {
      title: "22. Force Majeure",
      content: <p>The hotel shall not be liable for any failure or delay in providing services caused by circumstances beyond its reasonable control, including natural disasters, fire, flood, government restrictions, civil disturbances, utility failures, or other unforeseen circumstances.</p>
    },
    {
      title: "23. Hotel's Right to Refuse or Terminate a Stay",
      content: (
        <div className="space-y-2">
          <p>Bethel Residency reserves the right to refuse accommodation or terminate a guest&apos;s stay where reasonably necessary due to: Violation of applicable law; Serious breach of hotel terms and conditions; Threatening, abusive, or violent behavior; Significant disturbance to other guests; Damage to hotel property; Safety or security concerns; or Failure to settle outstanding charges.</p>
          <p>Any outstanding amounts or applicable charges shall remain payable.</p>
        </div>
      )
    },
    {
      title: "24. Taxes & Government Charges",
      content: <p>All applicable GST, government taxes, statutory charges, and other legally applicable fees shall be charged in addition to the room rate unless specifically stated otherwise.</p>
    },
    {
      title: "25. Privacy",
      content: (
        <div className="space-y-2">
          <p>Guest information shall be collected and handled in accordance with the hotel&apos;s Privacy Policy and applicable laws.</p>
          <p>Guests may contact the hotel for information regarding the collection and use of their personal information.</p>
        </div>
      )
    },
    {
      title: "26. Acceptance of Terms",
      content: (
        <div className="space-y-2">
          <p>By making a reservation, paying the applicable advance, completing check-in, or staying at Bethel Residency, the guest confirms that they have read, understood, and agreed to these Terms & Conditions.</p>
          <p>The hotel reserves the right to amend these Terms & Conditions from time to time. The applicable terms shall be those in effect at the time of the guest&apos;s reservation or stay.</p>
        </div>
      )
    }
  ];

  return (
    <main className="pt-32 pb-24 min-h-screen bg-brand-cream">
      <div className="container mx-auto px-6 md:px-12 max-w-4xl">
        <SectionHeading 
          title="Terms & Conditions" 
          subtitle="Where Comfort Meets Class"
          align="left"
        />

        <div className="prose prose-lg text-gray-600 font-light mt-12 space-y-8 max-w-none">
          <p>
            These Terms & Conditions apply to all guests staying at <strong>Bethel Residency</strong>. By making a reservation or checking in to the hotel, the guest acknowledges and agrees to comply with the following terms.
          </p>
          
          <div className="space-y-8 mt-8">
            {terms.map((term, index) => (
              <div key={index} className="border-b border-gray-200 pb-6">
                <h3 className="text-xl font-serif text-brand-charcoal mb-4">{term.title}</h3>
                <div className="text-gray-600 font-light leading-relaxed text-base">
                  {term.content}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-8 bg-brand-offwhite p-8 rounded-sm border border-gray-100 mt-12">
            <h3 className="text-2xl font-serif text-brand-charcoal mb-4">Contact Us</h3>
            <p className="text-gray-600 font-light">
              <strong>Phone No.</strong> 8967815300<br/>
              <strong>Email:</strong> bethelresidencyslg@gmail.com<br/>
              <strong>Address:</strong><br/>
              Lower Bagdogra<br/>
              Batlabari, P.O Rangia<br/>
              Police station Bagdogra, 735014
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
