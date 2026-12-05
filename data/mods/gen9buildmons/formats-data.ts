import { Pokedex as Base } from '../../pokedex';

export const FormatsData: import('../../../sim/dex-species').ModdedSpeciesFormatsDataTable = {
	poliwrath: {
		isNonstandard: null,
		tier: "UU",
	},
	furret: {
		isNonstandard: null,
		tier: "UU",
	},
	noctowl: {
		isNonstandard: null,
		tier: "UU",
	},
	granbull: {
		isNonstandard: null,
		tier: "OU",
	},
	octillery: {
		isNonstandard: null,
		tier: "UU",
	},
	medicham: {
		isNonstandard: null,
		tier: "OU",
	},
	floatzel: {
		isNonstandard: null,
		tier: "UU",
	},
	weavile: {
		isNonstandard: null,
		tier: "UU",
	},
	crustle: {
		isNonstandard: null,
		tier: "OU",
	},
	vanilluxe: {
		isNonstandard: null,
		tier: "UU",
	},
	beheeyem: {
		isNonstandard: null,
		tier: "OU",
	},
	accelgor: {
		isNonstandard: null,
		tier: "OU",
	},
	durant: {
		isNonstandard: null,
		tier: "OU",
	},
	delphox: {
		isNonstandard: null,
		tier: "UU",
	},
	noivern: {
		isNonstandard: null,
		tier: "UU",
	},
	typenull: {
		isNonstandard: null,
		tier: "UU",
	},
	thievul: {
		isNonstandard: null,
		tier: "OU",
	},
	perrserker: {
		isNonstandard: null,
		tier: "UU",
	},
	houndstone: {
		isNonstandard: null,
		tier: "OU",
	},
};

for (const pokemon in Base) {
	const key = pokemon as keyof typeof FormatsData;
	if (!FormatsData[key]) FormatsData[key] = { inherit: true, isNonstandard: "Custom", tier: "Illegal", natDexTier: "Illegal", doublesTier: "Illegal" };
}
