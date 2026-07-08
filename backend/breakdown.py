"""
Breakdown module for Carbon Footprint Tracker.
Distributes predicted total emissions across 5 categories using
research-based emission factor weights derived from IPCC/EPA data.
"""


# ── Emission factor lookup tables (kg CO2e / year equivalent) ───────────────

TRANSPORT_MODE_FACTORS = {
    "private": 2800,
    "public": 700,
    "walk/bicycle": 50,
}

VEHICLE_TYPE_FACTORS = {
    "petrol": 1.0,
    "diesel": 1.1,
    "hybrid": 0.5,
    "electric": 0.2,
    "lpg": 0.8,
    "": 0.0,
}

AIR_TRAVEL_FACTORS = {
    "never": 0,
    "rarely": 250,
    "frequently": 1100,
    "very frequently": 2200,
}

DIET_FACTORS = {
    "omnivore": 1600,
    "pescatarian": 1200,
    "vegetarian": 900,
    "vegan": 600,
}

COOKING_FACTORS = {
    "stove": 400,
    "oven": 500,
    "microwave": 200,
    "grill": 350,
    "airfryer": 180,
}

HEATING_FACTORS = {
    "coal": 2500,
    "wood": 1800,
    "natural gas": 1200,
    "electricity": 800,
}

SHOWER_FACTORS = {
    "less frequently": 150,
    "daily": 400,
    "twice a day": 800,
    "more frequently": 1100,
}

ENERGY_EFFICIENCY_FACTORS = {
    "Yes": 0.7,   # 30% savings with efficiency
    "No": 1.0,
    "Sometimes": 0.85,
}

WASTE_BAG_SIZE_FACTORS = {
    "small": 0.6,
    "medium": 1.0,
    "large": 1.5,
    "extra large": 2.0,
}

RECYCLING_FACTORS = {
    "": 1.0,
    # Multiple recycling items reduce waste emissions
}


def _safe_float(value, default=0.0):
    """Safely convert a value to float."""
    try:
        return float(value)
    except (ValueError, TypeError):
        return default


def _normalize(val: str) -> str:
    """Lowercase + strip a string value."""
    return str(val).strip().lower() if val else ""


def get_breakdown(data: dict, total_emission: float = None) -> dict:
    """
    Calculate the emission breakdown across 5 categories.

    Uses research-based emission factor weights to compute raw scores
    for each category, then distributes the model's predicted total
    proportionally across categories.

    Args:
        data: Raw user input dictionary with all feature fields.
        total_emission: The model's predicted total emission (kg CO2/year).
                       If None, raw scores are used as absolute values.

    Returns:
        Dictionary with 'categories' list and 'total' value.
    """

    # ── 1. Transportation ──────────────────────────────────────────────────
    transport = _normalize(data.get("Transport", ""))
    vehicle_type = _normalize(data.get("Vehicle Type", ""))
    vehicle_distance = _safe_float(data.get("Vehicle Monthly Distance Km", 0))
    air_travel = _normalize(data.get("Frequency of Traveling by Air", ""))

    # Base transport emission from mode
    transport_base = TRANSPORT_MODE_FACTORS.get(transport, 700)

    # Scale by vehicle type if private transport
    vehicle_multiplier = VEHICLE_TYPE_FACTORS.get(vehicle_type, 0.5)
    if transport == "private":
        # Distance factor: scale from base using monthly km
        # Average is ~1000 km/month; normalize around that
        distance_factor = vehicle_distance / 1000.0 if vehicle_distance > 0 else 1.0
        transport_score = transport_base * vehicle_multiplier * distance_factor
    else:
        transport_score = transport_base

    # Add air travel
    transport_score += AIR_TRAVEL_FACTORS.get(air_travel, 250)

    # ── 2. Diet & Food ─────────────────────────────────────────────────────
    diet = _normalize(data.get("Diet", ""))
    grocery_bill = _safe_float(data.get("Monthly Grocery Bill", 150))
    cooking = _normalize(data.get("Cooking_With", ""))

    diet_score = DIET_FACTORS.get(diet, 1200)

    # Grocery bill: higher spending correlates with more food waste / imports
    # Average grocery ~$200/month; scale linearly
    grocery_factor = grocery_bill / 200.0 if grocery_bill > 0 else 1.0
    diet_score *= min(max(grocery_factor, 0.5), 2.0)  # clamp between 0.5x and 2x

    # Cooking method
    # Handle multi-value cooking (e.g., "Stove, Oven")
    cooking_items = [c.strip().lower() for c in cooking.split(",")]
    cooking_score = sum(COOKING_FACTORS.get(c, 300) for c in cooking_items) / max(len(cooking_items), 1)
    diet_score += cooking_score

    # ── 3. Energy ──────────────────────────────────────────────────────────
    heating = _normalize(data.get("Heating Energy Source", ""))
    efficiency = data.get("Energy efficiency", "No")  # keep original case for lookup
    shower = _normalize(data.get("How Often Shower", ""))

    energy_score = HEATING_FACTORS.get(heating, 1000)
    energy_score += SHOWER_FACTORS.get(shower, 400)

    # Apply efficiency modifier
    eff_multiplier = ENERGY_EFFICIENCY_FACTORS.get(efficiency, 1.0)
    energy_score *= eff_multiplier

    # ── 4. Waste ───────────────────────────────────────────────────────────
    waste_size = _normalize(data.get("Waste Bag Size", ""))
    waste_count = _safe_float(data.get("Waste Bag Weekly Count", 2))
    recycling = data.get("Recycling", "")

    # Base waste: size * weekly count * 52 weeks * emission per bag
    size_factor = WASTE_BAG_SIZE_FACTORS.get(waste_size, 1.0)
    waste_score = size_factor * waste_count * 52 * 5  # ~5 kg CO2e per average bag/year

    # Recycling reduces waste emissions
    if recycling:
        recycling_items = [r.strip() for r in str(recycling).split(",")]
        recycling_reduction = min(len(recycling_items) * 0.08, 0.5)  # up to 50% reduction
        waste_score *= (1.0 - recycling_reduction)

    # ── 5. Lifestyle ───────────────────────────────────────────────────────
    screen_time = _safe_float(data.get("How Long TV PC Daily Hour", 3))
    internet_hours = _safe_float(data.get("How Long Internet Daily Hour", 3))
    new_clothes = _safe_float(data.get("How Many New Clothes Monthly", 5))
    social_activity = _normalize(data.get("Social Activity", ""))

    # Screen/internet: ~50-100g CO2 per hour of screen use per day over a year
    lifestyle_score = (screen_time * 70 + internet_hours * 55) * 365 / 1000

    # New clothes: fast fashion ~20-30 kg CO2 per garment
    lifestyle_score += new_clothes * 25 * 12  # monthly → yearly

    # Social activity: "often" = more travel/events/consumption
    social_factors = {"never": 0.6, "sometimes": 0.8, "often": 1.2}
    lifestyle_score *= social_factors.get(social_activity, 1.0)

    # ── Normalize to predicted total ───────────────────────────────────────
    raw_scores = {
        "Transportation": max(transport_score, 10),
        "Diet & Food": max(diet_score, 10),
        "Energy": max(energy_score, 10),
        "Waste": max(waste_score, 10),
        "Lifestyle": max(lifestyle_score, 10),
    }

    raw_total = sum(raw_scores.values())
    actual_total = total_emission if total_emission and total_emission > 0 else raw_total

    # Category metadata
    CATEGORY_META = {
        "Transportation": {"icon": "🚗", "color": "#3B82F6"},
        "Diet & Food":    {"icon": "🥗", "color": "#10B981"},
        "Energy":         {"icon": "⚡", "color": "#F59E0B"},
        "Waste":          {"icon": "🗑️", "color": "#EF4444"},
        "Lifestyle":      {"icon": "💻", "color": "#8B5CF6"},
    }

    categories = []
    for name, raw_score in raw_scores.items():
        percentage = (raw_score / raw_total) * 100 if raw_total > 0 else 20.0
        emission = (raw_score / raw_total) * actual_total if raw_total > 0 else actual_total / 5

        meta = CATEGORY_META[name]
        categories.append({
            "name": name,
            "icon": meta["icon"],
            "percentage": round(percentage, 1),
            "emission": round(emission, 1),
            "color": meta["color"],
        })

    # Sort by emission descending for better presentation
    categories.sort(key=lambda c: c["emission"], reverse=True)

    return {
        "categories": categories,
        "total": round(actual_total, 1),
    }
