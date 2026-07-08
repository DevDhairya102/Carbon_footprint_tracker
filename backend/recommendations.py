"""
Recommendations module for Carbon Footprint Tracker.
Generates personalized, actionable recommendations based on user inputs
and compares against optimal emission-reducing behaviors.
"""


def _normalize(val) -> str:
    """Lowercase + strip a string value."""
    return str(val).strip().lower() if val else ""


def _safe_float(value, default=0.0):
    """Safely convert a value to float."""
    try:
        return float(value)
    except (ValueError, TypeError):
        return default


def get_recommendations(data: dict, predicted_emission: float) -> list:
    """
    Generate personalized recommendations based on user's input data.

    Analyzes each feature against optimal values and generates
    actionable suggestions sorted by estimated CO2 savings.

    Args:
        data: Raw user input dictionary with all feature fields.
        predicted_emission: The model's predicted emission (kg CO2/year).

    Returns:
        List of 5-8 recommendation dicts sorted by highest savings.
    """
    recommendations = []
    rec_id = 0

    transport = _normalize(data.get("Transport", ""))
    vehicle_type = _normalize(data.get("Vehicle Type", ""))
    vehicle_distance = _safe_float(data.get("Vehicle Monthly Distance Km", 0))
    air_travel = _normalize(data.get("Frequency of Traveling by Air", ""))
    diet = _normalize(data.get("Diet", ""))
    grocery_bill = _safe_float(data.get("Monthly Grocery Bill", 0))
    shower = _normalize(data.get("How Often Shower", ""))
    heating = _normalize(data.get("Heating Energy Source", ""))
    waste_size = _normalize(data.get("Waste Bag Size", ""))
    waste_count = _safe_float(data.get("Waste Bag Weekly Count", 0))
    recycling = _normalize(data.get("Recycling", ""))
    screen_time = _safe_float(data.get("How Long TV PC Daily Hour", 0))
    internet_hours = _safe_float(data.get("How Long Internet Daily Hour", 0))
    new_clothes = _safe_float(data.get("How Many New Clothes Monthly", 0))
    energy_efficiency = _normalize(data.get("Energy efficiency", ""))
    cooking = _normalize(data.get("Cooking_With", ""))

    # ── 1. Private transport with high distance ────────────────────────────
    if transport == "private" and vehicle_distance > 500:
        savings = int(vehicle_distance * 0.17 * 12)  # ~0.17 kg CO2/km saved by switching
        if vehicle_type in ("petrol", "diesel"):
            savings = int(savings * 1.2)

        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Transportation",
            "icon": "🚗",
            "title": "Switch to public transport or carpooling",
            "description": (
                f"Your private vehicle usage of {int(vehicle_distance)} km/month "
                f"contributes significantly to your carbon footprint. "
                f"Switching to public transport, carpooling, or cycling for "
                f"regular commutes could drastically reduce your emissions."
            ),
            "estimated_savings": min(savings, 2500),
            "difficulty": "Medium",
            "current_value": f"{vehicle_type.capitalize()} vehicle, {int(vehicle_distance)} km/month",
            "suggested_value": "Public transport, cycling, or carpooling",
            "impact": "high" if savings > 500 else "medium",
        })

    # ── 2. Vehicle type upgrade ────────────────────────────────────────────
    if transport == "private" and vehicle_type in ("petrol", "diesel"):
        rec_id += 1
        savings = int(vehicle_distance * 0.10 * 12) if vehicle_distance > 0 else 400
        recommendations.append({
            "id": rec_id,
            "category": "Transportation",
            "icon": "🔋",
            "title": "Consider switching to an electric or hybrid vehicle",
            "description": (
                f"Your {vehicle_type} vehicle produces more emissions per km than "
                f"electric or hybrid alternatives. EVs can reduce per-km emissions by 60-80%."
            ),
            "estimated_savings": min(savings, 1800),
            "difficulty": "Hard",
            "current_value": f"{vehicle_type.capitalize()} vehicle",
            "suggested_value": "Electric or hybrid vehicle",
            "impact": "high" if savings > 400 else "medium",
        })

    # ── 3. Air travel ──────────────────────────────────────────────────────
    if air_travel in ("frequently", "very frequently"):
        savings = 1100 if air_travel == "frequently" else 2000
        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Transportation",
            "icon": "✈️",
            "title": "Reduce air travel frequency",
            "description": (
                f"Flying {air_travel} is one of the highest individual emission sources. "
                f"A single round-trip flight can emit 1-3 tonnes of CO2. Consider trains "
                f"for shorter trips or video calls for business meetings."
            ),
            "estimated_savings": savings,
            "difficulty": "Medium",
            "current_value": f"Fly {air_travel}",
            "suggested_value": "Fly rarely or choose trains for shorter distances",
            "impact": "high",
        })

    # ── 4. Diet ────────────────────────────────────────────────────────────
    if diet in ("omnivore", "pescatarian"):
        savings = 700 if diet == "omnivore" else 350
        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Diet & Food",
            "icon": "🥬",
            "title": "Incorporate more plant-based meals",
            "description": (
                f"Your {diet} diet has a higher carbon footprint than plant-based alternatives. "
                f"Meat production (especially beef and lamb) generates 10-50x more CO2 than "
                f"vegetables. Even replacing 2-3 meals per week with plant-based options helps."
            ),
            "estimated_savings": savings,
            "difficulty": "Easy" if diet == "pescatarian" else "Medium",
            "current_value": f"{diet.capitalize()} diet",
            "suggested_value": "Vegetarian or flexitarian diet (more plant-based meals)",
            "impact": "high" if diet == "omnivore" else "medium",
        })

    # ── 5. Grocery bill (very high) ────────────────────────────────────────
    if grocery_bill > 300:
        savings = int((grocery_bill - 200) * 1.5)
        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Diet & Food",
            "icon": "🛒",
            "title": "Opt for local and seasonal produce",
            "description": (
                f"Your monthly grocery bill of ${int(grocery_bill)} suggests higher "
                f"consumption. Imported and processed foods have larger carbon footprints. "
                f"Shopping locally, choosing seasonal produce, and reducing food waste "
                f"can lower both costs and emissions."
            ),
            "estimated_savings": min(savings, 500),
            "difficulty": "Easy",
            "current_value": f"${int(grocery_bill)}/month grocery spending",
            "suggested_value": "Local, seasonal shopping with meal planning",
            "impact": "medium",
        })

    # ── 6. Shower frequency ───────────────────────────────────────────────
    if shower in ("twice a day", "more frequently"):
        savings = 350 if shower == "twice a day" else 550
        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Energy",
            "icon": "🚿",
            "title": "Reduce shower frequency or duration",
            "description": (
                f"Showering {shower} uses significant water and energy for heating. "
                f"Reducing to once daily with shorter duration (under 5 minutes) "
                f"can save both water and the energy used to heat it."
            ),
            "estimated_savings": savings,
            "difficulty": "Easy",
            "current_value": f"Shower {shower}",
            "suggested_value": "Once daily, under 5 minutes",
            "impact": "medium",
        })

    # ── 7. Heating energy source ───────────────────────────────────────────
    if heating in ("coal", "wood"):
        savings = 1200 if heating == "coal" else 700
        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Energy",
            "icon": "🏠",
            "title": "Switch to cleaner heating energy",
            "description": (
                f"Using {heating} for heating is one of the most carbon-intensive options. "
                f"Natural gas produces ~50% less CO2 than coal, while heat pumps or "
                f"renewable electricity can reduce heating emissions by 70-90%."
            ),
            "estimated_savings": savings,
            "difficulty": "Hard",
            "current_value": f"{heating.capitalize()} heating",
            "suggested_value": "Natural gas, heat pump, or renewable electricity",
            "impact": "high",
        })

    # ── 8. Energy efficiency ───────────────────────────────────────────────
    if energy_efficiency in ("no", ""):
        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Energy",
            "icon": "💡",
            "title": "Improve home energy efficiency",
            "description": (
                "Your home lacks energy efficiency measures. Simple upgrades like "
                "LED lighting, better insulation, smart thermostats, and energy-efficient "
                "appliances can reduce energy consumption by 20-40%."
            ),
            "estimated_savings": 450,
            "difficulty": "Medium",
            "current_value": "No energy efficiency measures",
            "suggested_value": "LED lights, insulation, smart thermostat, efficient appliances",
            "impact": "medium",
        })

    # ── 9. Waste & recycling ──────────────────────────────────────────────
    has_recycling = bool(recycling and recycling not in ("", "none"))
    if (waste_count > 3 or waste_size in ("large", "extra large")) and not has_recycling:
        savings = int(waste_count * 40)
        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Waste",
            "icon": "♻️",
            "title": "Start recycling and reduce waste",
            "description": (
                f"You generate {int(waste_count)} bags of waste weekly "
                f"({waste_size} size) without recycling. Recycling paper, plastic, "
                f"glass, and metal can divert 30-50% of waste from landfills, "
                f"significantly reducing methane emissions."
            ),
            "estimated_savings": min(savings, 600),
            "difficulty": "Easy",
            "current_value": f"{int(waste_count)} {waste_size} bags/week, no recycling",
            "suggested_value": "Recycle, compost, and aim for 1-2 bags/week",
            "impact": "medium" if waste_count > 4 else "low",
        })
    elif not has_recycling:
        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Waste",
            "icon": "♻️",
            "title": "Start a recycling habit",
            "description": (
                "You're not currently recycling. Even basic recycling of paper, "
                "cardboard, glass, and plastics can reduce your waste footprint by 20-30%."
            ),
            "estimated_savings": 150,
            "difficulty": "Easy",
            "current_value": "No recycling",
            "suggested_value": "Recycle paper, plastic, glass, and metal",
            "impact": "low",
        })

    # ── 10. Screen time ───────────────────────────────────────────────────
    if screen_time > 7:
        savings = int((screen_time - 4) * 25)
        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Lifestyle",
            "icon": "📺",
            "title": "Reduce daily screen time",
            "description": (
                f"You spend {int(screen_time)} hours daily on TV/PC. Electronic devices "
                f"consume significant electricity. Reducing by even 2-3 hours daily "
                f"saves energy and has additional health benefits."
            ),
            "estimated_savings": min(savings, 300),
            "difficulty": "Easy",
            "current_value": f"{int(screen_time)} hours/day on TV/PC",
            "suggested_value": "Under 5 hours/day",
            "impact": "low",
        })

    # ── 11. Internet usage ────────────────────────────────────────────────
    if internet_hours > 5:
        savings = int((internet_hours - 3) * 20)
        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Lifestyle",
            "icon": "🌐",
            "title": "Optimize internet and streaming usage",
            "description": (
                f"You use the internet {int(internet_hours)} hours daily. "
                f"Data centers and networks consume energy. Reducing video streaming "
                f"quality, downloading instead of streaming, and limiting usage can help."
            ),
            "estimated_savings": min(savings, 200),
            "difficulty": "Easy",
            "current_value": f"{int(internet_hours)} hours/day online",
            "suggested_value": "Under 4 hours/day, lower streaming quality",
            "impact": "low",
        })

    # ── 12. Fast fashion ─────────────────────────────────────────────────
    if new_clothes > 20:
        savings = int((new_clothes - 5) * 25)
        rec_id += 1
        recommendations.append({
            "id": rec_id,
            "category": "Lifestyle",
            "icon": "👕",
            "title": "Adopt sustainable fashion habits",
            "description": (
                f"Buying {int(new_clothes)} new clothing items monthly is high. "
                f"The fashion industry is responsible for ~10% of global emissions. "
                f"Consider buying second-hand, choosing quality over quantity, "
                f"and repairing clothes instead of replacing them."
            ),
            "estimated_savings": min(savings, 800),
            "difficulty": "Medium",
            "current_value": f"{int(new_clothes)} new items/month",
            "suggested_value": "Under 5 items/month, choose sustainable brands",
            "impact": "high" if new_clothes > 30 else "medium",
        })

    # ── Sort by highest savings and limit to 5-8 ──────────────────────────
    recommendations.sort(key=lambda r: r["estimated_savings"], reverse=True)

    # Keep top 8, but ensure at least 5 if we have them
    recommendations = recommendations[:8]

    # Re-assign IDs after sorting
    for i, rec in enumerate(recommendations, 1):
        rec["id"] = i

    return recommendations
