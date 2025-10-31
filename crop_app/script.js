// Form submission handling
document.getElementById('prediction-form').addEventListener('submit', function(e) {
    e.preventDefault();
    // Here you would normally send the data to your backend
    // For demo purposes, we'll just show a mock result
    showResult();
});

function showResult() {
    const result = document.getElementById('result');
    const cropName = document.getElementById('cropName');
    const cropDescription = document.getElementById('cropDescription');
    const cropImage = document.getElementById('cropImage');

    // Mock result - replace with actual API call
    cropName.textContent = "Rice";
    cropDescription.textContent = "Based on your soil parameters and environmental conditions, Rice would be the ideal crop for your field. Rice thrives in humid conditions with good rainfall.";
    cropImage.src = "https://img.icons8.com/color/96/000000/rice-bowl.png";
    
    result.style.display = 'block';
    result.scrollIntoView({ behavior: 'smooth' });
}

function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Add header
    doc.setFontSize(20);
    doc.setTextColor(248, 180, 0);
    doc.text("AgriSmart Crop Recommendation Report", 20, 20);
    
    // Add current date
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 30);
    
    // Add form values
    doc.setTextColor(0);
    const fields = [
        { label: "Nitrogen", id: "nitrogen", unit: "kg/ha" },
        { label: "Phosphorus", id: "phosphorus", unit: "kg/ha" },
        { label: "Potassium", id: "potassium", unit: "kg/ha" },
        { label: "Temperature", id: "temperature", unit: "°C" },
        { label: "Humidity", id: "humidity", unit: "%" },
        { label: "pH", id: "ph", unit: "" },
        { label: "Rainfall", id: "rainfall", unit: "mm" },
        { label: "State", id: "state", unit: "" }
    ];

    let y = 45;
    fields.forEach(field => {
        const value = document.getElementById(field.id).value;
        doc.text(`${field.label}: ${value}${field.unit}`, 20, y);
        y += 10;
    });
    
    // Add recommendation if available
    const result = document.getElementById('result');
    if (result.style.display !== 'none') {
        doc.setFontSize(14);
        doc.setTextColor(248, 180, 0);
        doc.text("Recommended Crop", 20, y + 10);
        
        doc.setFontSize(12);
        doc.setTextColor(0);
        doc.text(document.getElementById('cropName').textContent, 20, y + 20);
        
        const description = document.getElementById('cropDescription').textContent;
        doc.setFontSize(10);
        doc.text(description, 20, y + 30, { maxWidth: 170 });
    }
    
    doc.save("AgriSmart_Crop_Recommendation.pdf");
}

function logout() {
    // Add your logout logic here
    window.location.href = 'index.html';
}

// Add input validation
document.querySelectorAll('input[type="number"]').forEach(input => {
    input.addEventListener('input', function() {
        validateInput(this);
    });
});

function validateInput(input) {
    const value = parseFloat(input.value);
    let min, max;
    
    switch(input.id) {
        case 'nitrogen':
            min = 0; max = 140;
            break;
        case 'phosphorus':
            min = 5; max = 145;
            break;
        case 'potassium':
            min = 5; max = 205;
            break;
        case 'temperature':
            min = 8; max = 44;
            break;
        case 'humidity':
            min = 14; max = 100;
            break;
        case 'ph':
            min = 3.5; max = 10;
            break;
        case 'rainfall':
            min = 20; max = 300;
            break;
    }

    if (value < min || value > max) {
        input.setCustomValidity(`Please enter a value between ${min} and ${max}`);
    } else {
        input.setCustomValidity('');
    }
}
