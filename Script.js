        // Mendapatkan elemen display (layar) dan semua tombol kalkulator
        const display = document.getElementById('display');
        const buttons = document.querySelectorAll('.btn-calc');
        const statusImage = document.getElementById('statusImage');
        let currentInput = ''; // Menyimpan input yang sedang dimasukkan

        /**
         * Fungsi untuk mengubah gambar status dan teks.
         * @param {string} text Teks yang akan ditampilkan.
         * @param {string} color Warna latar belakang (hex).
         * @param {string} textColor Warna teks (hex).
         */
        function updateStatus(text, color = '4C1D95', textColor = 'E5E7EB') {
            // Menggunakan warna ungu gelap sebagai default
            const imageUrl = `https://placehold.co/400x100/${color}/${textColor}?text=${text.replace(/ /g, '+')}`;
            statusImage.src = imageUrl;
        }

        /**
         * Menambahkan logika untuk menangani input dari tombol.
         * @param {string} value Nilai (angka atau operator) dari tombol.
         */
        function handleInput(value) {
            // Mengganti status ke normal setiap kali ada input
            updateStatus('Kalkulator', '4C1D95', 'E5E7EB');

            if (value === 'C') {
                // Tombol Clear: Reset semua
                currentInput = '';
                display.value = '0';
            } else if (value === 'DEL') {
                // Tombol Delete: Hapus karakter terakhir
                currentInput = currentInput.slice(0, -1);
                display.value = currentInput || '0';
            } else if (value === '=') {
                // Tombol Sama Dengan: Hitung hasil
                calculateResult();
            } else if (value === '%') {
                // Tombol Persen: Menghitung persentase dari angka terakhir
                handlePercentage();
            } else {
                // Angka dan Operator lainnya
                appendValue(value);
            }
        }

        /**
         * Menambahkan nilai ke currentInput sambil menangani validasi operator ganda/titik ganda.
         */
        function appendValue(value) {
            const lastChar = currentInput.slice(-1);
            const isOperator = (char) => ['+', '-', '*', '/'].includes(char);

            // Menghindari dua operator berurutan (ganti operator lama dengan yang baru)
            if (isOperator(value) && isOperator(lastChar)) {
                currentInput = currentInput.slice(0, -1) + value;
            } 
            // Menghindari titik ganda setelah operator
            else if (value === '.' && lastChar === '.') {
                return;
            }
            // Menghindari operator di awal input
            else if (isOperator(value) && currentInput === '') {
                 // Tidak melakukan apa-apa jika operator di awal (kecuali minus untuk bilangan negatif)
                 if (value === '-') {
                    currentInput += value;
                 }
            } 
            else {
                currentInput += value;
            }

            display.value = currentInput;
        }

        /**
         * Menangani operasi persentase.
         */
        function handlePercentage() {
            try {
                // Mencari angka terakhir dalam ekspresi
                const match = currentInput.match(/(\d+\.?\d*)$/);
                if (match) {
                    const number = parseFloat(match[0]);
                    const percentValue = number / 100;
                    currentInput = currentInput.replace(/(\d+\.?\d*)$/, percentValue.toString());
                    display.value = currentInput;
                }
            } catch (error) {
                updateStatus('Error Persen!', 'DC2626', 'FFFFFF');
                currentInput = '';
                display.value = 'Error';
            }
        }

        /**
         * Menghitung hasil dari ekspresi yang ada di currentInput.
         */
        function calculateResult() {
            try {
                if (currentInput === '') {
                    display.value = '0';
                    return;
                }
                
                // Mengganti operator persen (%) dengan '*0.01*' sebelum evaluasi
                let expression = currentInput.replace(/%/g, '*0.01');

                let result = eval(expression);
                
                // Pengecekan khusus untuk Pembagian Nol (Infinity) atau hasil yang tidak valid (NaN)
                if (result === Infinity || result === -Infinity || isNaN(result)) {
                    updateStatus('ERROR!', 'DC2626', 'FFFFFF'); // Merah untuk error
                    display.value = 'Infinity';
                    currentInput = '';
                    return;
                }

                // Membulatkan hasil jika terlalu panjang untuk menjaga tampilan tetap rapi
                if (result.toString().length > 10) {
                    result = parseFloat(result.toFixed(6));
                }

                display.value = result;
                currentInput = result.toString(); // Set input berikutnya dari hasil
                updateStatus('Hasil Ditemukan', '10B981', 'FFFFFF'); // Hijau untuk sukses

            } catch (error) {
                // Menangani error seperti sintaks tidak valid
                updateStatus('Error Sintaks!', 'DC2626', 'FFFFFF');
                display.value = 'ERROR!';
                currentInput = '';
            }
        }

        // --- Event Listeners ---
        
        // Memasang event listener untuk setiap tombol
        buttons.forEach(button => {
            button.addEventListener('click', () => {
                const value = button.dataset.value;
                handleInput(value);
            });
        });

        // Event listener untuk input keyboard
        document.addEventListener('keydown', (e) => {
            let key = e.key;

            if (key === 'Enter') {
                e.preventDefault(); 
                key = '=';
            } 
            else if (key === 'Backspace') {
                key = 'DEL';
            }

            const allowedKeys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '-', '*', '/', '.', '=', 'C', 'DEL', '%'];
            if (allowedKeys.includes(key)) {
                handleInput(key);
            }
        });
        
