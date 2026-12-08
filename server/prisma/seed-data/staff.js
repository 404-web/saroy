// Demo staff (also shown on the login page "Demo kirish" box).
export const staff = [
  { key: 'bahodir', fullName: 'Bahodir Rahimov', role: 'DIRECTOR', phone: '+998900000001', password: 'direktor123', hiredDaysAgo: 1400 },
  { key: 'dilnoza', fullName: 'Dilnoza Yusupova', role: 'MANAGER', phone: '+998900000002', password: 'menejer123', hiredDaysAgo: 900 },
  { key: 'sardor', fullName: 'Sardor Qodirov', role: 'MANAGER', phone: '+998900000008', password: 'menejer123', hiredDaysAgo: 420 },
  { key: 'rustam', fullName: 'Rustam Karimov', role: 'CHEF', phone: '+998900000003', password: 'oshpaz123', hiredDaysAgo: 1300 },
  { key: 'aziza', fullName: 'Aziza Tursunova', role: 'CHEF', phone: '+998900000004', password: 'oshpaz123', hiredDaysAgo: 640 },
  { key: 'otabek', fullName: 'Otabek Nazarov', role: 'CHEF', phone: '+998900000009', password: 'oshpaz123', hiredDaysAgo: 210 },
  { key: 'javohir', fullName: 'Javohir Aliyev', role: 'WAITER', phone: '+998900000005', password: 'afitsant123', hiredDaysAgo: 520 },
  { key: 'madina', fullName: 'Madina Ergasheva', role: 'WAITER', phone: '+998900000006', password: 'afitsant123', hiredDaysAgo: 760 },
  { key: 'shohruh', fullName: 'Shohruh Islomov', role: 'WAITER', phone: '+998900000007', password: 'afitsant123', hiredDaysAgo: 150 },
  { key: 'nilufar', fullName: 'Nilufar Saidova', role: 'WAITER', phone: '+998900000011', password: 'afitsant123', hiredDaysAgo: 330 },
  { key: 'mijoz', fullName: 'Test Mijoz', role: 'CUSTOMER', phone: '+998900000010', password: 'mijoz123' },
];

const first = ['Aziz', 'Bekzod', 'Dilshod', 'Eldor', 'Farrux', 'Gulnora', 'Hilola', 'Iroda', 'Jasur', 'Kamola', 'Laziz', 'Malika', 'Nodir', 'Oydin', 'Pulat', 'Ravshan', 'Sevara', 'Temur', 'Umida', 'Vohid', 'Yulduz', 'Zarina', 'Anvar', 'Barno', 'Doniyor', 'Feruza', 'Gayrat', 'Husan', 'Islom', 'Jamila', 'Kamron', 'Lola', 'Mirjalol', 'Nargiza', 'Odil', 'Rayhona', 'Sanjar', 'Shahnoza', 'Tohir', 'Ulugbek'];
const last = ['Abdullayev', 'Boboyev', 'Choriyev', 'Davronov', 'Ergashev', 'Fayzullayev', 'Gofurov', 'Hamidov', 'Ismoilov', 'Jurayev', 'Karimov', 'Latipov', 'Mirzayev', 'Normatov', 'Olimov', 'Po\'latov', 'Rasulov', 'Sobirov', 'Toshmatov', 'Usmonov'];
const femaleNames = new Set(['Gulnora', 'Hilola', 'Iroda', 'Kamola', 'Malika', 'Oydin', 'Sevara', 'Umida', 'Yulduz', 'Zarina', 'Barno', 'Feruza', 'Jamila', 'Lola', 'Nargiza', 'Rayhona', 'Shahnoza']);

export const customers = first.map((f, i) => {
  const surname = last[i % last.length];
  const fem = femaleNames.has(f);
  return {
    fullName: `${f} ${fem ? surname.replace(/ov$/, 'ova').replace(/ev$/, 'eva').replace(/yev$/, 'yeva') : surname}`,
    phone: `+99893${String(1000000 + i * 7919).slice(0, 7)}`,
  };
});
