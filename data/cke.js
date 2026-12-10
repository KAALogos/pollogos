// Zbiór TRENING — zadania z oficjalnych arkuszy CKE (formuła 2023, poziom podstawowy, część 2: test historycznoliteracki).
// Treść zadań i zasady oceniania: wyłącznie pliki CKE. Weryfikacja: odczyt arkuszy 10.12.2026.
(function(){
const B='https://cke.gov.pl/images/_EGZAMIN_MATURALNY_OD_2023/Arkusze_egzaminacyjne/';
const S={
 '2023-maj':{a:B+'2023/Jezyk_polski/poziom_podstawowy/MPOP-P1-100-2305.pdf',z:B+'2023/Jezyk_polski/poziom_podstawowy/MPOP-P1-100-2305-zasady.pdf',code:'MPOP-P1-100-2305'},
 '2024-maj':{a:B+'2024/Jezyk_polski/poziom_podstawowy/MPOP-P1-100-A-2405-arkusz.pdf',z:B+'2024/Jezyk_polski/poziom_podstawowy/MPOP-P1-100-2405-zasady.pdf',code:'MPOP-P1-100-2405'},
 '2025-maj':{a:B+'2025/Jezyk_polski/poziom_podstawowy/MPOP-P1-100-A-2505-arkusz.pdf',z:B+'2025/zasady_oceniania/MPOP-P1-100-2505-zasady.pdf',code:'MPOP-P1-100-2505'},
 '2026-maj':{a:B+'2026/Jezyk_polski/poziom_podstawowy/MPOP-P1-100-A-2605-arkusz.pdf',z:B+'2026/Jezyk_polski/poziom_podstawowy/MPOP-P1-100-2605-zasady.pdf',code:'MPOP-P1-100-2605'}
};
const T=[
 {year:2023,session:'maj',task:'7',points:1,epoch:'Antyk',work:'Mit o wojnie trojańskiej',skill:'Uzasadnienie trafności nazwy na podstawie mitu',material:'tekst popularnonaukowy o wirusie „koń trojański”'},
 {year:2025,session:'maj',task:'6',points:1,epoch:'Antyk',work:'Mitologia: Herakles, Ikar',skill:'Rozpoznanie postaci mitologicznych we fragmentach wierszy',material:'fragmenty wierszy Adama Asnyka i Zbigniewa Herberta'},
 {year:2026,session:'maj',task:'8',points:1,epoch:'Średniowiecze',work:'Pieśń o Rolandzie',skill:'Interpretacja fragmentu w świetle tekstu o kulturze średniowiecza',material:'André Vauchez o relacji wasal–senior; Pieśń o Rolandzie'},
 {year:2026,session:'maj',task:'9',points:1,epoch:'Antyk',work:'Stoicyzm (kontekst)',skill:'Rozpoznanie nawiązania do stoicyzmu',material:'fragmenty pieśni Jana Kochanowskiego'}
];
window.PL_CKE=T.map(t=>{const s=S[t.year+'-'+t.session];return {...t,code:s.code,sheet:s.a,rules:s.z}});
})();
