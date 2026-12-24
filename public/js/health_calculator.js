document.getElementById("healthCalculatorForm").addEventListener("submit", function (event) {
    event.preventDefault(); // Prevent form submission

    // Get user inputs
    const weight = parseFloat(document.getElementById("weight").value);
    const height = parseFloat(document.getElementById("height").value);
    const age = Number(document.getElementById("age").value);
    const gender = document.getElementById("gender").value;

    // Check if inputs are valid
    const results = document.getElementById("results");
    results.textContent = "";
    if (![weight, height, age].every(value => Number.isFinite(value) && value > 0) || !Number.isInteger(age)) {
        alert("Please fill out all fields correctly.");
        return;
    }

    if (age < 20) {
        results.textContent = "This calculator uses adult BMI categories for ages 20 and older.";
        return;
    }

    // Calculate BMI
    const heightInMeters = height / 100; // Convert height from cm to meters
    const rawBMI = weight / (heightInMeters * heightInMeters);
    const bmi = rawBMI.toFixed(2);

    // https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html
    let bmiCategory;
    if (rawBMI < 18.5) {
        bmiCategory = 'Underweight';
    } else if (rawBMI < 25) {
        bmiCategory = 'Healthy weight';
    } else if (rawBMI < 30) {
        bmiCategory = 'Overweight';
    } else {
        bmiCategory = 'Obesity';
    }

    // Calculate BMR using Mifflin-St Jeor equation
    let bmr;
    if (gender === "male") {
        bmr = 10 * weight + 6.25 * height - 5 * age + 5; // For males
    } else {
        bmr = 10 * weight + 6.25 * height - 5 * age - 161; // For females
    }

    // Calculate Daily Caloric Needs (TDEE)
    const activityFactor = 1.55; // Assuming moderate activity level
    const tdee = (bmr * activityFactor).toFixed(2);

    results.innerHTML = `
        <h3>Adult estimates</h3>
        <p><strong>BMI:</strong> ${bmi} (${bmiCategory})</p>
        <p>BMI is a screening measure. Categories use the unrounded value.</p>
        <p><strong>Estimated TDEE (moderate activity):</strong> ${tdee} kcal/day</p>
        <p><strong>Healthy weight BMI interval:</strong> 18.5 to below 25
        (approximately ${(18.5 * heightInMeters ** 2).toFixed(1)} kg to below ${(25 * heightInMeters ** 2).toFixed(1)} kg at this height).</p>
    `;
});
