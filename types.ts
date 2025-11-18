
export interface Client {
  id: string;
  name: string;
  phone: string;
  cpf: string;
  cnh: string;
  address: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
  };
}

export interface Trailer {
  id: string;
  chassis: string;
  plate: string;
  size: string;
}

export interface Rental {
  id: string;
  client: Client;
  trailer: Trailer;
  rentalDetails: {
    pickupDate: string;
    returnDate: string;
    value: number;
  };
  createdAt: string; // ISO string date
}

export interface Indication {
  id: string;
  clientName: string;
  clientCpf: string;
  trailerPlate: string;
  indicatedAt: string; // ISO string date
}
