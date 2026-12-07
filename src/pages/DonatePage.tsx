import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ImagePlus, ShieldCheck, Upload } from 'lucide-react';
import { useFoodBridge } from '../context/FoodBridgeContext';
import type { DietaryTag, FoodCategory } from '../types/foodbridge';
import { toDateTimeLocalValue } from '../utils/dateFormat';

const FOOD_CATEGORIES: FoodCategory[] = [
  'Cooked Meals',
  'Bakery & Bread',
  'Fresh Produce',
  'Dairy & Beverages',
  'Packaged Goods',
];

const DIETARY_OPTIONS: DietaryTag[] = [
  'Veg',
  'Non-Veg',
  'Vegan',
  'Contains Dairy',
  'Contains Nuts',
  'Contains Gluten',
];

export const DonatePage: React.FC = () => {
  const { user, addDonation } = useFoodBridge();
  const navigate = useNavigate();

  const now = new Date();
  const fourHoursLater = new Date(now.getTime() + 4 * 3600 * 1000);

  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState<FoodCategory>('Cooked Meals');
  const [quantity, setQuantity] = useState('15');
  const [unit, setUnit] = useState('servings');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [preparedAt, setPreparedAt] = useState(toDateTimeLocalValue(now));
  const [pickupDeadline, setPickupDeadline] = useState(
    toDateTimeLocalValue(fourHoursLater)
  );
  const [dietaryTags, setDietaryTags] = useState<DietaryTag[]>(['Veg']);
  const [checkUnserved, setCheckUnserved] = useState(false);
  const [checkTemp, setCheckTemp] = useState(false);
  const [checkFssai, setCheckFssai] = useState(false);

  const [locationName, setLocationName] = useState(user?.area || '');
  const [address, setAddress] = useState('');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const toggleDietaryTag = (tag: DietaryTag) => {
    setDietaryTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const qtyNum = Number(quantity);
    if (!foodName.trim()) {
      setError('Please enter the food name.');
      return;
    }
    if (!qtyNum || qtyNum <= 0) {
      setError('Please enter a valid quantity.');
      return;
    }
    if (new Date(pickupDeadline).getTime() <= Date.now()) {
      setError('Pickup deadline must be in the future.');
      return;
    }
    if (!locationName.trim()) {
      setError('Please enter a pickup location.');
      return;
    }
    if (!contactPhone.trim()) {
      setError('Please provide a contact phone number.');
      return;
    }
    if (!checkUnserved || !checkTemp || !checkFssai) {
      setError('Please confirm all three FSSAI food safety checks before publishing.');
      return;
    }

    const created = addDonation({
      foodName,
      category,
      quantity: qtyNum,
      unit,
      description:
        description.trim() ||
        'Fresh surplus food available for community pickup.',
      imageUrl,
      preparedAt: new Date(preparedAt).toISOString(),
      pickupDeadline: new Date(pickupDeadline).toISOString(),
      dietaryTags,
      safetyConfirmed: true,
      locationName,
      address: address.trim() || locationName,
      contactPhone,
    });

    setSubmittedId(created.id);
  };

  if (submittedId) {
    return (
      <div className="px-4 py-10 max-w-lg mx-auto">
        <div className="bg-white rounded-3xl border border-[#EAE3D7] p-6 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-bold text-[#1E1E1E]">
            Donation Listed!
          </h1>
          <p className="text-sm text-[#4A453F] leading-relaxed">
            Thank you for sharing surplus food. Nearby NGOs and volunteers can
            now discover and claim your listing.
          </p>
          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              to={`/donations/${submittedId}`}
              className="w-full bg-[#A91D24] hover:bg-[#8E171D] text-white font-semibold text-sm py-3 rounded-xl transition-colors"
            >
              View Listing
            </Link>
            <Link
              to="/my-donations"
              className="w-full bg-[#FAF7F2] hover:bg-[#EFE9DF] text-[#1E1E1E] font-semibold text-sm py-3 rounded-xl border border-[#E5DEC9] transition-colors"
            >
              Go to My Donations
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-5 space-y-5 max-w-2xl mx-auto">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-xl bg-white border border-[#E5DEC9] flex items-center justify-center text-[#1E1E1E] cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-[#1E1E1E]">Donate Food</h1>
          <p className="text-xs text-[#6B655E]">
            Share surplus edible food with your community
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-3 text-xs font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
              Food Name *
            </label>
            <input
              type="text"
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              placeholder="e.g., Vegetable Biryani & Raita"
              className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25 focus:border-[#A91D24]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
              Food Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FoodCategory)}
              className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25 focus:border-[#A91D24]"
            >
              {FOOD_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
                Quantity *
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25 focus:border-[#A91D24]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
                Unit *
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="servings, kg, loaves"
                className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25 focus:border-[#A91D24]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
              Dietary & Allergen Tags
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DIETARY_OPTIONS.map((tag) => {
                const selected = dietaryTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleDietaryTag(tag)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#1E1E1E] text-white border-[#1E1E1E]'
                        : 'bg-[#FAF7F2] text-[#4A453F] border-[#E5DEC9]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
              Food Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Packaging details, spice level, or storage instructions..."
              className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25 focus:border-[#A91D24]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
              Food Photo
            </label>
            <label className="flex items-center justify-center gap-2 w-full bg-[#FAF7F2] border border-dashed border-[#D6CEBF] rounded-xl p-4 text-xs font-medium text-[#6B655E] cursor-pointer hover:bg-[#F3EDE2] transition-colors">
              {imageUrl ? (
                <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                  <ImagePlus className="w-4 h-4" />
                  <span>Photo selected (tap to change)</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#A91D24]" />
                  <span>Upload food photo (optional)</span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
                Prepared Date & Time
              </label>
              <input
                type="datetime-local"
                value={preparedAt}
                onChange={(e) => setPreparedAt(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25 focus:border-[#A91D24]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
                Pickup Deadline *
              </label>
              <input
                type="datetime-local"
                value={pickupDeadline}
                onChange={(e) => setPickupDeadline(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25 focus:border-[#A91D24]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
              Pickup Area / Location *
            </label>
            <input
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="e.g., Indiranagar 100ft Rd"
              className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25 focus:border-[#A91D24]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
              Full Pickup Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Building, street, or landmark"
              className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25 focus:border-[#A91D24]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E1E1E] mb-1.5">
              Contact Phone *
            </label>
            <input
              type="tel"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+91 98450 00000"
              className="w-full bg-[#FAF7F2] border border-[#E5DEC9] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#A91D24]/25 focus:border-[#A91D24]"
            />
          </div>
        </div>

        {/* FSSAI Food Safety Checklist */}
        <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#A91D24]" />
            <h2 className="text-sm font-bold text-[#1E1E1E]">
              FSSAI Food Safety Checklist *
            </h2>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#4A453F] cursor-pointer">
            <input
              type="checkbox"
              checked={checkUnserved}
              onChange={(e) => setCheckUnserved(e.target.checked)}
              className="mt-0.5 accent-[#A91D24]"
            />
            <span>
              This food is untouched, unserved surplus (never served to plates).
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-xs text-[#4A453F] cursor-pointer">
            <input
              type="checkbox"
              checked={checkTemp}
              onChange={(e) => setCheckTemp(e.target.checked)}
              className="mt-0.5 accent-[#A91D24]"
            />
            <span>
              Stored hygienically in clean, food-grade containers at safe
              temperature.
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-xs text-[#4A453F] cursor-pointer">
            <input
              type="checkbox"
              checked={checkFssai}
              onChange={(e) => setCheckFssai(e.target.checked)}
              className="mt-0.5 accent-[#A91D24]"
            />
            <span>
              I agree to FSSAI Save Food Share Food hygiene guidelines for
              surplus redistribution.
            </span>
          </label>
        </div>

        <button
          type="submit"
          className="w-full bg-[#A91D24] hover:bg-[#8E171D] active:scale-[0.99] text-white font-semibold text-sm py-3.5 rounded-2xl shadow-sm transition-all cursor-pointer"
        >
          Publish Food Donation
        </button>

        <div className="bg-white rounded-2xl border border-[#EAE3D7] p-4 text-xs text-[#4A453F] space-y-1.5">
          <p className="font-semibold text-[#1E1E1E]">What can be donated?</p>
          <p>
            <strong>Accepted:</strong> Unserved cooked meals, packaged dry
            goods, fresh bakery items, uncut or hygienically packed produce.
          </p>
          <p>
            <strong>Not accepted:</strong> Plate leftovers, spoiled food, or
            expired dairy/meat.
          </p>
        </div>
      </form>
    </div>
  );
};
