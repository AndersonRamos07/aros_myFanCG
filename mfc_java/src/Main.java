public class Main{
    public static void main(String[] args)
    {

        Pack pack1 = new Pack("Uber", 150.00);
        Pack pack2 = new Pack("Lalamove", 50.00);
        Shift shift1 = new Shift(34526.8, pack1, 34577.5);
        Shift shift2 = new Shift(34526.8, pack2, 34577.5);

        shift1.add(pack2);

        System.out.println(shift1.toString());
        System.out.println(shift2.toString());
        /*
        //TODO:

            input {
                apps utilizados, String
                valores em reais, R$ double
                km de inicio, double km
                km de termino, double km
                gasolina, R$ double <opcional>
                preco, R$ double <opcional>
            }
            output {
                total em R$, R$ double
                total em km, double km
                total de horas, data h
                R$/km, R$ double /km
                R$/h, R$ double /h
                consumo, double km/l <opcional>
            }
        */
    }
}