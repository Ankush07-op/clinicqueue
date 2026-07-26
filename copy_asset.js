const fs = require('fs');
try {
  fs.copyFileSync(
    'C:\\Users\\pande\\.gemini\\antigravity-ide\\brain\\f4209ac4-4f35-4591-97f2-18976fde4ddb\\clinic_location_map_1785094249690.png',
    'd:\\Projects\\clinicqueue\\frontend\\public\\clinic_location_map.png'
  );
  console.log('Copy successful!');
} catch (err) {
  console.error('Copy failed:', err.message);
}
